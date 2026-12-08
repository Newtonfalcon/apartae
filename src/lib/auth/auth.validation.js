// src/lib/auth/auth.validation.js
import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter a valid email address."));

const fullName = z
  .string()
  .trim()
  .min(2, "Enter your full name.")
  .max(80, "Use 80 characters or fewer.");

// Policy: 8-128 characters with at least one letter and one number.
const newPassword = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use 128 characters or fewer.")
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const registerSchema = z
  .object({
    fullName,
    email,
    password: newPassword,
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const profileSchema = z.object({ fullName });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const forgotPasswordSchema = z.object({ email });

// Returns { values } on success or { errors: { field: message } } on failure.
export function validate(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return { values: result.data, errors: null };
  const errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] ?? "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return { values: null, errors };
}