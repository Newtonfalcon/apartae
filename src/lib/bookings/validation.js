// src/lib/bookings/validation.js
// Shared (client + server) request schemas for the booking engine. Notice what is NOT here: no price, no host id,
// no guest id and no status. Those are always decided by the server.
import { z } from "zod";
import { validate } from "@/lib/auth/auth.validation";
import { MESSAGE_MAX, REASON_MAX } from "./constants";

export { validate };

const docId = z.string().regex(/^[A-Za-z0-9_-]{6,128}$/, "Choose a property.");
const date = z.string({ error: "Choose a date." }).regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.");
const guests = z.preprocess((v) => (typeof v === "string" && v.trim() !== "" ? Number(v) : v), z.number({ error: "Choose how many guests." }).int("Choose how many guests.").min(1, "Choose how many guests.").max(40, "Too many guests."));

export const quoteSchema = z.object({ propertyId: docId, checkIn: date, checkOut: date, guests });

export const createBookingSchema = quoteSchema.extend({
  message: z.string().trim().max(MESSAGE_MAX, `Use ${MESSAGE_MAX} characters or fewer.`).optional().default(""),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).optional(),
});

export const cancelSchema = z.object({ reason: z.string().trim().max(REASON_MAX, `Use ${REASON_MAX} characters or fewer.`).optional().default("") });

export const availabilitySchema = z.object({
  action: z.enum(["block", "unblock"], { error: "Unknown action." }),
  from: date,
  to: date,
  reason: z.string().trim().max(100, "Use 100 characters or fewer.").optional().default(""),
});