// src/lib/admin/validation.js
import { z } from "zod";
import { validate } from "@/lib/auth/auth.validation";
import { PROPERTY_ACTIONS } from "./constants";

export { validate };

const reason = (min = 5, label = "A reason") => z.string({ error: `${label} is required.` }).trim().min(min, `${label} is required (at least ${min} characters).`).max(600, "Use 600 characters or fewer.");
const optionalReason = z.string().trim().max(600, "Use 600 characters or fewer.").optional().default("");
const day = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.").refine((v) => !Number.isNaN(Date.parse(v)), "Use a valid date.");
const maybeDay = z.preprocess((v) => (v === "" || v == null ? null : v), day.nullable());
const int = (label, min, max) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : typeof v === "string" ? Number(v) : v), z.number({ error: `${label} is required.` }).int("Use a whole number.").min(min, `${label} must be at least ${min}.`).max(max, `${label} must be ${max} or fewer.`));

export const applicationDecisionSchema = z
  .object({ decision: z.enum(["under_review", "approved", "rejected"], { error: "Unknown decision." }), note: optionalReason })
  .refine((v) => v.decision !== "rejected" || v.note.length >= 5, { path: ["note"], message: "A reason is required to reject an application (at least 5 characters)." });

export const noteSchema = z.object({ text: reason(3, "A note") });

export const propertyActionSchema = z
  .object({ action: z.enum(Object.keys(PROPERTY_ACTIONS), { error: "Unknown action." }), reason: optionalReason })
  .refine((v) => !PROPERTY_ACTIONS[v.action].reason || v.reason.length >= 5, { path: ["reason"], message: "A reason is required for this action (at least 5 characters)." });

export const userActionSchema = z.object({ action: z.enum(["suspend", "reactivate"], { error: "Unknown action." }), reason: reason() });

export const bookingOverrideSchema = z.object({ status: z.enum(["declined", "cancelled", "expired"], { error: "Choose a status." }), reason: reason(10, "A reason") });

export const reviewActionSchema = z.object({ action: z.enum(["hide", "restore"], { error: "Unknown action." }), reason: reason() });

export const featuredSchema = z
  .object({ featured: z.boolean({ error: "Choose featured or not." }), order: int("Display order", 1, 99).optional().default(50), startsAt: maybeDay, endsAt: maybeDay })
  .refine((v) => !v.startsAt || !v.endsAt || v.endsAt >= v.startsAt, { path: ["endsAt"], message: "The end date cannot be before the start date." });

export const supportUpdateSchema = z
  .object({
    status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
    assignedTo: z.preprocess((v) => (v === "" ? null : v), z.string().regex(/^[A-Za-z0-9_-]{6,128}$/).nullable().optional()),
    note: z.string().trim().max(1000, "Use 1000 characters or fewer.").optional(),
  })
  .refine((v) => v.status !== undefined || v.assignedTo !== undefined || (v.note && v.note.length >= 2), { message: "Nothing to update." });

const email = z.string().trim().toLowerCase().min(1, "Enter an email address.").pipe(z.email("Enter a valid email address."));
export const settingsSchema = z.object({
  platformName: z.string().trim().min(2, "Enter the platform name.").max(60),
  contactEmail: email,
  supportEmail: email,
  supportPhone: z.string().trim().max(30, "Use 30 characters or fewer.").regex(/^[0-9+()\s.-]*$/, "Use digits, spaces and + ( ) - only.").default(""),
  city: z.string().trim().min(2, "Enter a city.").max(60),
  acceptingHostApplications: z.boolean(),
  bookingRequestExpiryHours: int("Request expiry (hours)", 1, 168),
  maxBookingNights: int("Maximum nights", 1, 365),
  serviceFeePercent: int("Service fee (%)", 0, 30),
  maxFeatured: int("Maximum featured listings", 1, 24),
  featuredDefaultDays: int("Default featured duration (days)", 1, 365),
});
