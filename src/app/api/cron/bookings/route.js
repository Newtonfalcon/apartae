// src/app/api/cron/bookings/route.js
// Scheduled maintenance: expires unanswered requests and unpaid holds, warns holds close to expiry, and completes
// finished stays. Correctness never depends on this running: expiry is also enforced inside every claim transaction
// and whenever a booking is read. Call it every few minutes from any scheduler with the CRON_SECRET header.
import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { fail, json } from "@/lib/auth/api";
import { bookingEngine } from "@/services/bookingEngine.service";

function authorised(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return null; // not configured
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

export async function GET(request) {
  await connection();
  const ok = authorised(request);
  if (ok === null) return json({ message: "Scheduled maintenance is not configured (set CRON_SECRET)." }, 503);
  if (!ok) return json({ message: "Unauthorized." }, 401);
  try {
    return json({ ok: true, ...(await bookingEngine.sweep()) });
  } catch (err) {
    return fail(err);
  }
}