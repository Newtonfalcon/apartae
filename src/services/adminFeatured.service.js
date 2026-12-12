// src/services/adminFeatured.service.js
// Featuring is a set of fields on the existing properties/{id} document (featured, featuredOrder, featuredFrom,
// featuredTo). There is no second collection. The public site reads them through propertyService.listFeatured.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getDb, requireAdminActor } from "@/lib/server/db";
import { auditEntry, auditRef } from "@/lib/server/audit";
import { AuthError } from "@/lib/auth/errors";
import { adminSettingsService } from "./adminSettings.service";
import { toProperty } from "./property.service";

const COL = "properties";
const brief = (s) => {
  const p = toProperty(s);
  return { id: p.id, title: p.title, area: p.area, status: p.status, cover: p.images[0]?.url ?? null, nightlyPrice: p.nightlyPrice, featured: p.featured, featuredOrder: p.featuredOrder, featuredFrom: p.featuredFrom, featuredTo: p.featuredTo };
};

export const adminFeaturedService = {
  async overview() {
    const db = getDb();
    const [featured, published, settings] = await Promise.all([
      db.collection(COL).where("featured", "==", true).limit(100).get(),
      db.collection(COL).where("status", "==", "published").limit(100).get(),
      adminSettingsService.get(),
    ]);
    const current = featured.docs.map(brief).sort((a, b) => (a.featuredOrder ?? 50) - (b.featuredOrder ?? 50));
    const candidates = published.docs.map(brief).filter((p) => !p.featured);
    return { current, candidates, settings };
  },

  async set(actor, id, { featured, order = 50, startsAt = null, endsAt = null }) {
    requireAdminActor(actor);
    const settings = await adminSettingsService.get();
    const db = getDb();
    const ref = db.collection(COL).doc(id);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new AuthError("not-found", "Property not found.", 404);
      const d = snap.data();
      const before = { featured: Boolean(d.featured), order: d.featuredOrder ?? null, startsAt: d.featuredFrom ?? null, endsAt: d.featuredTo ?? null };

      if (featured) {
        if (d.status !== "published") throw new AuthError("not-published", "Only approved, published listings can be featured.", 409);
        if (!d.featured) {
          const current = await tx.get(db.collection(COL).where("featured", "==", true).limit(100));
          if (current.size >= settings.maxFeatured) throw new AuthError("limit", `You can feature up to ${settings.maxFeatured} listings. Remove one first, or raise the limit in settings.`, 409);
        }
        tx.update(ref, { featured: true, featuredOrder: order, featuredFrom: startsAt, featuredTo: endsAt, featuredBy: actor.uid, featuredAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      } else {
        tx.update(ref, { featured: false, featuredOrder: null, featuredFrom: null, featuredTo: null, updatedAt: FieldValue.serverTimestamp() });
      }
      tx.create(auditRef(db), auditEntry(actor, { action: featured ? "featured.set" : "featured.remove", collection: COL, targetId: id, previous: before, next: featured ? { featured: true, order, startsAt, endsAt } : { featured: false } }));
    });
    return { featured: { id, featured } };
  },
};
