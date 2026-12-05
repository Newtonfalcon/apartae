// src/lib/auth/redirect.js
// Redirect helpers shared by client forms and server code.
import { ROLE_HOME } from "./roles";

// Only allow same-site relative paths. Blocks "//evil.com", "/\evil.com", "https://..." etc.
export function safeRedirectPath(value) {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  if (value.startsWith("/api/")) return null;
  return value;
}

export function getPostLoginPath(user, next) {
  if (!user.emailVerified) return "/verify-email";
  return safeRedirectPath(next) ?? ROLE_HOME[user.role] ?? "/";
}