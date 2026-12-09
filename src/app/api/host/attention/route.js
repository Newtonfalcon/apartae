// src/app/api/host/attention/route.js
// Header notification dot: live count of pending booking requests. Nothing is stored.
import { connection } from "next/server";
import { fail, guardApi, json } from "@/lib/auth/api";
import { hostBookingService } from "@/services/hostBooking.service";

export async function GET(request) {
  await connection();
  const { user, error } = await guardApi(request, { roles: ["host"] });
  if (error) return error;
  try {
    return json({ count: await hostBookingService.countPending(user.uid) });
  } catch (err) {
    return fail(err);
  }
}