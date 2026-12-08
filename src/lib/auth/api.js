// src/lib/auth/api.js
// Shared guard for cookie-authenticated API routes.
import "server-only";
import { NextResponse } from "next/server";
import { getSessionUser, isSameOrigin } from "./session";

const noStore = { "Cache-Control": "no-store" };
export const json = (body, status = 200) => NextResponse.json(body, { status, headers: noStore });

// Returns { user } or { error: Response }.
// write:true adds the CSRF origin check; roles restricts access (checked server-side from the session).
export async function guardApi(request, { write = false, roles } = {}) {
  if (write && !isSameOrigin(request)) return { error: json({ message: "Request blocked." }, 403) };
  const user = await getSessionUser();
  if (!user) return { error: json({ message: "Please log in to continue." }, 401) };
  if (roles && !roles.includes(user.role)) return { error: json({ message: "You do not have access to this." }, 403) };
  return { user };
}