// src/app/api/guest/attention/route.js
// Drives the header notification dot: bookings that are waiting on the guest. No stored notifications.
import { connection } from "next/server";
import { guardApi, json } from "@/lib/auth/api";
import { bookingService } from "@/services/booking.service";

export async function GET(request) {
  await connection();
  const { user, error } = await guardApi(request, { roles: ["guest"] });
  if (error) return error;
  return json({ count: await bookingService.countAwaitingPayment(user.uid) });
}