// src/lib/guest/validation.js
import { z } from "zod";
import { validate } from "@/lib/auth/auth.validation";

export { validate };

export const supportSchema = z.object({
  subject: z.string().trim().min(3, "Add a short subject (at least 3 characters).").max(120, "Use 120 characters or fewer."),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(2000, "Use 2000 characters or fewer."),
  bookingId: z.string().regex(/^[A-Za-z0-9]{10,40}$/).optional().or(z.literal("")),
});

export const emailChangeSchema = z.object({
  newEmail: z.string().trim().toLowerCase().min(1, "Enter the new email address.").pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your current password."),
});

export const deletionSchema = z.object({
  confirm: z.literal("DELETE", { error: "Type DELETE to confirm." }),
});

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

// Identify the real image type from its first bytes. Never trust the client-supplied MIME type.
export function sniffImage(buf) {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { type: "image/png", ext: "png" };
  if (buf.length > 12 && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return { type: "image/webp", ext: "webp" };
  return null;
}
