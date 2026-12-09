// src/app/api/host/bookings/[id]/respond/route.js
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { bookingResponseSchema, validate } from "@/lib/host/validation";
import { hostBookingService } from "@/services/hostBooking.service";

// The only booking mutation a host has: accept or decline a pending request. Prices, guest,
// payment records and every other status are not reachable from here.
export async function POST(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"], verified: true });
  if (error) return error;

  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Booking not found." }, 404);
  const { values, errors } = validate(bookingResponseSchema, (await readJson(request)) ?? {});
  if (!values) return json({ message: errors.decision ?? "Invalid request." }, 400);

  try {
    return json({ booking: await hostBookingService.respond(user.uid, id, values.decision) });
  } catch (err) {
    return fail(err);
  }
}