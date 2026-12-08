// src/proxy.js
// Optimistic gate only: sends visitors without a session cookie to /login.
// Real verification (signature, expiry, revocation, role) happens server-side in the pages
// via requireRole() / requireUser(), so this is never the sole protection.
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("apartae_session")) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/guest/:path*", "/account/:path*", "/host/:path*", "/admin/:path*"],
};