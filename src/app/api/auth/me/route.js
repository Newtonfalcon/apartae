// src/app/api/auth/me/route.js
import { connection } from "next/server";
import { NextResponse } from "next/server";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  await connection(); // always per-request: this response depends on the caller's cookie
  const configured = Boolean(getFirebaseAdmin());
  const user = configured ? await getSessionUser() : null;
  return NextResponse.json({ user, configured }, { headers: { "Cache-Control": "no-store" } });
}