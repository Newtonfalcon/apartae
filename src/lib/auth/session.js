// src/lib/auth/session.js
// Server-only session cookie + authorization helpers.
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { userService, toPublicUser } from "@/services/user.service";
import { AuthError } from "./errors";
import { ROLE_HOME } from "./roles";

export const SESSION_COOKIE = "apartae_session";
const SESSION_DAYS = 5; // Firebase allows 5 minutes to 14 days.
const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000;
const RECENT_SIGN_IN_SECONDS = 5 * 60;

export function sessionCookieOptions(maxAgeSeconds = SESSION_MS / 1000) {
  return {
    httpOnly: true, // not readable by JavaScript
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

// CSRF defence for cookie-authenticated POST routes.
export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === request.headers.get("host");
    } catch {
      return false;
    }
  }
  return ["same-origin", "none"].includes(request.headers.get("sec-fetch-site") ?? "");
}

// Exchanges a freshly issued Firebase ID token for an HTTP-only session cookie value.
export async function createSession(idToken) {
  const admin = getFirebaseAdmin();
  if (!admin) throw new AuthError("not-configured", "Authentication is not configured on the server.", 503);

  const decoded = await admin.auth.verifyIdToken(idToken, true);
  if (Date.now() / 1000 - decoded.auth_time > RECENT_SIGN_IN_SECONDS) {
    throw new AuthError("recent-signin-required", "Please sign in again.", 401);
  }

  const profile = await userService.ensureProfile(decoded, { syncVerified: true });
  if (profile.accountStatus !== "active") {
    throw new AuthError("account-disabled", "This account is not active. Contact support.", 403);
  }

  const cookie = await admin.auth.createSessionCookie(idToken, { expiresIn: SESSION_MS });
  return { cookie, user: toPublicUser(profile) };
}

// Verifies the session cookie (including revocation) and returns the current profile, or null.
export const getSessionUser = cache(async () => {
  const admin = getFirebaseAdmin();
  if (!admin) return null;

  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;

  try {
    const decoded = await admin.auth.verifySessionCookie(cookie, true);
    let profile = await userService.ensureProfile(decoded);
    // Session claims are frozen at login, so check the real verification state while unverified.
    if (!profile.emailVerified) profile = await userService.syncEmailVerified(profile);
    if (profile.accountStatus !== "active") return null;
    return toPublicUser(profile);
  } catch {
    return null; // expired, revoked or invalid
  }
});

// For server components and pages. `next` is the path to return to after login.
export async function requireUser({ next = "/", verified = false } = {}) {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (verified && !user.emailVerified) redirect("/verify-email");
  return user;
}

export async function requireRole(roles, { next = "/", verified = true } = {}) {
  const user = await requireUser({ next, verified });
  if (!roles.includes(user.role)) redirect(ROLE_HOME[user.role] ?? "/");
  return user;
}