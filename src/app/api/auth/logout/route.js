// src/app/api/auth/logout/route.js
import { NextResponse } from "next/server";
import { SESSION_COOKIE, isSameOrigin, sessionCookieOptions } from "@/lib/auth/session";

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Request blocked." }, { status: 403 });
  }
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(0), maxAge: 0 });
  return response;
}