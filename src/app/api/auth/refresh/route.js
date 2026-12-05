// src/app/api/auth/refresh/route.js
// Re-reads the real email verification state from Firebase Authentication.
import { NextResponse } from "next/server";
import { getSessionUser, isSameOrigin } from "@/lib/auth/session";

export async function POST(request) {
  const headers = { "Cache-Control": "no-store" };
  if (!isSameOrigin(request)) return NextResponse.json({ message: "Request blocked." }, { status: 403, headers });
  const user = await getSessionUser(); // syncs emailVerified from Firebase Auth when unverified
  if (!user) return NextResponse.json({ message: "Not signed in." }, { status: 401, headers });
  return NextResponse.json({ user }, { headers });
}