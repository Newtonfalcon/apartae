// src/lib/auth/api.js
// Shared guard for cookie-authenticated API routes.
import "server-only";
import { NextResponse } from "next/server";
import { AuthError } from "./errors";
import { getSessionUser, isSameOrigin } from "./session";

const noStore = { "Cache-Control": "no-store" };
export const json = (body, status = 200) => NextResponse.json(body, { status, headers: noStore });

// Returns { user } or { error: Response }.
// write:true adds the CSRF origin check; roles restricts access (checked server-side from the session).
export async function guardApi(request, { write = false, roles, verified = false } = {}) {
  if (write && !isSameOrigin(request)) return { error: json({ message: "Request blocked." }, 403) };
  const user = await getSessionUser();
  if (!user) return { error: json({ message: "Please log in to continue." }, 401) };
  if (roles && !roles.includes(user.role)) return { error: json({ message: "You do not have access to this." }, 403) };
  if (verified && !user.emailVerified) return { error: json({ message: "Verify your email address to continue." }, 403) };
  return { user };
}
// Maps service errors to responses. Unexpected errors are logged and returned as a generic 500.
export function fail(err, fallback = "Something went wrong. Please try again.") {
  if (err instanceof AuthError) return json({ message: err.message, ...(err.details ? { details: err.details } : {}) }, err.status);
  console.error("API error:", err?.code ?? err?.message);
  return json({ message: fallback }, 500);
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export const isDocId = (v) => typeof v === "string" && /^[A-Za-z0-9_-]{6,128}$/.test(v);