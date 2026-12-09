// src/lib/host/validation.js
import { z } from "zod";
import { validate } from "@/lib/auth/auth.validation";
import { AMENITY_KEYS, PROPERTY_TYPE_KEYS, STEP_FIELDS } from "./constants";

export { validate };

const text = (min, max, label) =>
  z.string({ error: `${label} is required.` }).trim().min(min, `${label}: enter at least ${min} characters.`).max(max, `${label}: use ${max} characters or fewer.`);

// Accepts "1,500", "12" or 12. Empty means "not provided".
const clean = (v) => (v === "" || v == null ? undefined : typeof v === "string" ? Number(v.replace(/,/g, "")) : v);

const num = (label, min, max) =>
  z.preprocess(clean, z.number({ error: `${label} is required.` }).int("Use a whole number.").min(min, `${label} must be at least ${min}.`).max(max, `${label} must be ${max} or fewer.`));

const numOr = (label, min, max, fallback) =>
  z.preprocess((v) => clean(v) ?? fallback, z.number({ error: `${label} must be a number.` }).int("Use a whole number.").min(min, `${label} must be at least ${min}.`).max(max, `${label} must be ${max} or fewer.`));

const coord = (label, min, max) =>
  z.preprocess((v) => clean(v) ?? null, z.number({ error: `${label} must be a number.` }).min(min, `${label} must be between ${min} and ${max}.`).max(max, `${label} must be between ${min} and ${max}.`).nullable());

const propertyType = z.enum(PROPERTY_TYPE_KEYS, { error: "Choose a property type." });

// ---------- host application ----------
export const applicationSchema = z.object({
  fullName: text(2, 80, "Full name"),
  phoneNumber: z.string({ error: "Phone number is required." }).trim().refine((v) => {
    const digits = v.replace(/\D/g, "");
    return /^\+?[0-9\s().-]+$/.test(v) && digits.length >= 7 && digits.length <= 15;
  }, "Enter a valid phone number."),
  residentialAddress: text(5, 200, "Residential address"),
  applicantType: z.enum(["owner", "manager"], { error: "Tell us if you are the owner or a manager." }),
  hostingExperience: z.enum(["none", "under_1", "one_to_3", "over_3"], { error: "Choose your hosting experience." }),
  propertyCount: num("Number of properties", 1, 500),
  preferredContactMethod: z.enum(["phone", "email", "whatsapp"], { error: "Choose a contact method." }),
  propertyLocation: text(2, 120, "Property location"),
  propertyType,
  bedrooms: num("Bedrooms", 0, 20),
  propertyDescription: text(20, 1000, "Description"),
});

// ---------- property wizard steps ----------
export const basicSchema = z.object({
  title: text(5, 80, "Title"),
  propertyType,
  description: text(30, 2000, "Description"),
});

export const locationSchema = z
  .object({
    state: text(2, 40, "State"),
    city: text(2, 60, "City"),
    area: text(2, 60, "Area"),
    address: text(5, 160, "Street address"),
    latitude: coord("Latitude", -90, 90),
    longitude: coord("Longitude", -180, 180),
  })
  .refine((v) => (v.latitude === null) === (v.longitude === null), { path: ["longitude"], message: "Enter both latitude and longitude, or leave both empty." });

export const detailsSchema = z.object({
  bedrooms: num("Bedrooms", 0, 20),
  bathrooms: num("Bathrooms", 1, 20),
  maxGuests: num("Maximum guests", 1, 40),
  amenities: z.array(z.enum(AMENITY_KEYS)).max(AMENITY_KEYS.length).default([]).transform((a) => [...new Set(a)]),
});

export const pricingSchema = z.object({
  nightlyPrice: num("Nightly price", 5000, 5_000_000),
  cleaningFee: numOr("Cleaning fee", 0, 1_000_000, 0),
  minNights: numOr("Minimum stay", 1, 30, 1),
});

export const rulesSchema = z.object({
  checkIn: text(5, 200, "Check-in information"),
  checkOut: text(5, 200, "Check-out information"),
  houseRules: text(10, 1500, "House rules"),
  cancellationPolicy: text(10, 600, "Cancellation policy"),
});

export const STEP_SCHEMAS = { basic: basicSchema, location: locationSchema, details: detailsSchema, pricing: pricingSchema, rules: rulesSchema };

// Keeps only the fields that belong to a step, so nothing else can be smuggled into a save.
export function pickStep(step, input) {
  return Object.fromEntries((STEP_FIELDS[step] ?? []).map((k) => [k, input?.[k]]));
}

// Everything required to submit for review (photos are checked separately).
export function validateListing(doc) {
  const errors = {};
  for (const step of Object.keys(STEP_SCHEMAS)) {
    const r = STEP_SCHEMAS[step].safeParse(pickStep(step, doc));
    if (!r.success) errors[step] = [...new Set(r.error.issues.map((i) => i.message))];
  }
  return errors; // empty object means complete
}

// ---------- admin / booking decisions ----------
export const applicationReviewSchema = z.object({
  decision: z.enum(["under_review", "approved", "rejected"], { error: "Unknown decision." }),
  note: z.string().trim().max(500).optional().default(""),
});
export const propertyReviewSchema = z.object({
  decision: z.enum(["published", "rejected", "suspended"], { error: "Unknown decision." }),
  note: z.string().trim().max(500).optional().default(""),
});
export const bookingResponseSchema = z.object({
  decision: z.enum(["accept", "decline"], { error: "Choose accept or decline." }),
});
export const imageOrderSchema = z.object({
  order: z.array(z.string().regex(/^[A-Za-z0-9_-]{6,40}$/)).max(40),
});
