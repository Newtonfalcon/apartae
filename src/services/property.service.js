// src/services/property.service.js
// Server-only property listings: properties/{id}. Every record has a trusted hostId set by the server.
// Hosts can never set status, hostId or review fields: those only change through the functions below.
import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getDb, iso } from "@/lib/server/db";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { AuthError } from "@/lib/auth/errors";
import { MAX_IMAGES, MAX_PROPERTIES_PER_HOST, MIN_IMAGES, REVIEW_FIELDS } from "@/lib/host/constants";
import { todayInLagos } from "@/lib/bookings/format";
import { validateListing } from "@/lib/host/validation";

const COL = "properties";
const hex = (n) => randomBytes(n).toString("hex");
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function slugify(text) {
  return text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "stay";
}

export function toProperty(snap) {
  const d = snap.data();
  return {
    id: snap.id,
    hostId: d.hostId,
    slug: d.slug,
    status: d.status,
    title: d.title ?? "",
    propertyType: d.propertyType ?? "",
    description: d.description ?? "",
    state: d.state ?? "",
    city: d.city ?? "",
    area: d.area ?? "",
    address: d.address ?? "",
    latitude: d.latitude ?? null,
    longitude: d.longitude ?? null,
    bedrooms: d.bedrooms ?? null,
    bathrooms: d.bathrooms ?? null,
    maxGuests: d.maxGuests ?? null,
    amenities: d.amenities ?? [],
    nightlyPrice: d.nightlyPrice ?? null,
    cleaningFee: d.cleaningFee ?? 0,
    minNights: d.minNights ?? 1,
    checkIn: d.checkIn ?? "",
    checkOut: d.checkOut ?? "",
    houseRules: d.houseRules ?? "",
    cancellationPolicy: d.cancellationPolicy ?? "",
    images: (d.images ?? []).map((i) => ({ id: i.id, url: i.url, fileId: i.fileId, name: i.name ?? "" })),
    unavailableRanges: d.unavailableRanges ?? [], // written by the future availability service
    featured: Boolean(d.featured),
    featuredOrder: d.featuredOrder ?? null,
    featuredFrom: d.featuredFrom ?? null,
    featuredTo: d.featuredTo ?? null,
    rejectionReason: d.rejectionReason ?? null,
    createdAt: iso(d.createdAt),
    updatedAt: iso(d.updatedAt),
    submittedAt: iso(d.submittedAt),
    reviewedAt: iso(d.reviewedAt),
  };
}

// Public projection: no hostId or review metadata.
function toPublicListing(snap) {
  const { hostId, rejectionReason, reviewedAt, submittedAt, unavailableRanges, featured, featuredOrder, featuredFrom, featuredTo, ...rest } = toProperty(snap);
  return rest;
}

// Same error for "missing" and "someone else's" so ids cannot be probed.
async function ownedInTx(tx, hostId, id) {
  const ref = getDb().collection(COL).doc(id);
  const snap = await tx.get(ref);
  if (!snap.exists || snap.data().hostId !== hostId) throw new AuthError("not-found", "Property not found.", 404);
  if (["suspended", "archived"].includes(snap.data().status)) throw new AuthError("locked", "This listing is suspended or archived. Contact support to resolve it.", 403);
  return { ref, data: snap.data() };
}

const activity = (p) => p.updatedAt ?? p.createdAt ?? "";

export const propertyService = {
  async listForHost(hostId) {
    const snap = await getDb().collection(COL).where("hostId", "==", hostId).limit(MAX_PROPERTIES_PER_HOST + 1).get();
    return snap.docs.map(toProperty).sort((a, b) => activity(b).localeCompare(activity(a)));
  },

  async getForHost(hostId, id) {
    const snap = await getDb().collection(COL).doc(id).get();
    if (!snap.exists || snap.data().hostId !== hostId) return null;
    return toProperty(snap);
  },

  // Step 1 creates the draft. Status is always "draft"; hostId always comes from the session.
  async create(hostId, basic) {
    const db = getDb();
    const existing = await db.collection(COL).where("hostId", "==", hostId).limit(MAX_PROPERTIES_PER_HOST).get();
    if (existing.size >= MAX_PROPERTIES_PER_HOST) throw new AuthError("limit", `You can have up to ${MAX_PROPERTIES_PER_HOST} listings.`, 409);
    const ref = db.collection(COL).doc();
    await ref.create({
      hostId,
      slug: `${slugify(basic.title)}-${hex(3)}`,
      status: "draft",
      ...basic,
      amenities: [],
      images: [],
      rejectionReason: null,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      submittedAt: null,
      reviewedAt: null,
      reviewedBy: null,
    });
    return toProperty(await ref.get());
  },

  // `values` has been validated for exactly one wizard step. Returns whether re-review was triggered.
  async saveStep(hostId, id, values) {
    const db = getDb();
    const requiresReview = await db.runTransaction(async (tx) => {
      const { ref, data } = await ownedInTx(tx, hostId, id);
      const update = { ...values, updatedAt: FieldValue.serverTimestamp() };
      const important = REVIEW_FIELDS.some((k) => k in values && !same(values[k], data[k]));
      const reReview = important && data.status === "published";
      if (reReview) Object.assign(update, { status: "pending_review", submittedAt: FieldValue.serverTimestamp() });
      tx.update(ref, update);
      return reReview;
    });
    return { property: await this.getForHost(hostId, id), requiresReview };
  },

  // Cheap pre-check so an upload is not sent to ImageKit for a listing that cannot accept it.
  async assertCanAddImage(hostId, id) {
    const p = await this.getForHost(hostId, id);
    if (!p) throw new AuthError("not-found", "Property not found.", 404);
    if (["suspended", "archived"].includes(p.status)) throw new AuthError("locked", "This listing is suspended or archived. Contact support to resolve it.", 403);
    if (p.images.length >= MAX_IMAGES) throw new AuthError("limit", `You can add up to ${MAX_IMAGES} photos.`, 409);
  },

  async addImage(hostId, id, image) {
    const db = getDb();
    const stored = { id: hex(6), url: image.url, fileId: image.fileId, name: image.name ?? "", size: image.size ?? 0, uploadedAt: new Date().toISOString() };
    await db.runTransaction(async (tx) => {
      const { ref, data } = await ownedInTx(tx, hostId, id);
      const images = data.images ?? [];
      if (images.length >= MAX_IMAGES) throw new AuthError("limit", `You can add up to ${MAX_IMAGES} photos.`, 409);
      const update = { images: [...images, stored], updatedAt: FieldValue.serverTimestamp() };
      if (data.status === "published") Object.assign(update, { status: "pending_review", submittedAt: FieldValue.serverTimestamp() });
      tx.update(ref, update);
    });
    return { image: stored, property: await this.getForHost(hostId, id) };
  },

  // `order` is the desired list of image ids. Omitted ids are removed. The first image is the cover.
  // Only ids that already belong to this listing are accepted.
  async setImageOrder(hostId, id, order) {
    const db = getDb();
    let removed = [];
    await db.runTransaction(async (tx) => {
      const { ref, data } = await ownedInTx(tx, hostId, id);
      const images = data.images ?? [];
      const byId = new Map(images.map((i) => [i.id, i]));
      if (new Set(order).size !== order.length || order.some((x) => !byId.has(x))) {
        throw new AuthError("bad-order", "Those photos do not belong to this listing.", 400);
      }
      const next = order.map((x) => byId.get(x));
      removed = images.filter((i) => !order.includes(i.id)).map((i) => i.fileId);
      if (same(next.map((i) => i.id), images.map((i) => i.id))) return;
      const update = { images: next, updatedAt: FieldValue.serverTimestamp() };
      if (data.status === "published") Object.assign(update, { status: "pending_review", submittedAt: FieldValue.serverTimestamp() });
      tx.update(ref, update);
    });
    return { property: await this.getForHost(hostId, id), removedFileIds: removed };
  },

  // Draft or rejected -> pending_review, and only when the whole listing is complete.
  async submit(hostId, id) {
    const db = getDb();
    await db.runTransaction(async (tx) => {
      const { ref, data } = await ownedInTx(tx, hostId, id);
      if (!["draft", "rejected"].includes(data.status)) throw new AuthError("bad-status", "This listing has already been submitted.", 409);
      const problems = validateListing(data);
      const missing = Object.values(problems).flat();
      if ((data.images ?? []).length < MIN_IMAGES) missing.push(`Add at least ${MIN_IMAGES} photos.`);
      if (missing.length) {
        const err = new AuthError("incomplete", "Complete every step before submitting.", 422);
        err.details = missing;
        throw err;
      }
      tx.update(ref, { status: "pending_review", submittedAt: FieldValue.serverTimestamp(), rejectionReason: null, updatedAt: FieldValue.serverTimestamp() });
    });
    return this.getForHost(hostId, id);
  },

  // The only public read: published listings only. Returns null when Firebase is not configured.
  async getPublishedBySlug(slug) {
    if (!getFirebaseAdmin() || typeof slug !== "string" || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
    const snap = await getDb().collection(COL).where("slug", "==", slug).where("status", "==", "published").limit(1).get();
    return snap.empty ? null : toPublicListing(snap.docs[0]);
  },

  // Featured listings for the public site: published, featured and inside their date window.
  // Returns [] when Firebase is not configured so the public pages never crash.
  async listFeatured(limit = 4) {
    if (!getFirebaseAdmin()) return [];
    const snap = await getDb().collection(COL).where("status", "==", "published").where("featured", "==", true).limit(50).get();
    const today = todayInLagos();
    return snap.docs
      .filter((d) => (!d.data().featuredFrom || d.data().featuredFrom <= today) && (!d.data().featuredTo || d.data().featuredTo >= today))
      .sort((a, b) => (a.data().featuredOrder ?? 50) - (b.data().featuredOrder ?? 50))
      .slice(0, limit)
      .map(toPublicListing);
  },
};