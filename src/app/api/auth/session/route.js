// src/app/api/auth/session/route.js
import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth/errors";
import { SESSION_COOKIE, createSession, isSameOrigin, sessionCookieOptions } from "@/lib/auth/session";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ message: "Request blocked." }, { status: 403, headers: noStore });
  }

  let idToken;
  try {
    ({ idToken } = await request.json());
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400, headers: noStore });
  }
  if (typeof idToken !== "string" || !idToken) {
    return NextResponse.json({ message: "Invalid request." }, { status: 400, headers: noStore });
  }

  try {
    const { cookie, user } = await createSession(idToken);
    const response = NextResponse.json({ user }, { headers: noStore });
    response.cookies.set(SESSION_COOKIE, cookie, sessionCookieOptions());
    return response;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status, headers: noStore });
    }
    console.error("Session creation failed:", err?.code ?? err?.message);
    return NextResponse.json({ message: "We could not start your session. Please sign in again." }, { status: 401, headers: noStore });
  }
}