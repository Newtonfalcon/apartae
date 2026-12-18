// src/app/api/bookings/route.js
import { fail, guardApi, json, readJson } from "@/lib/auth/api";
import { createBookingSchema, validate } from "@/lib/bookings/validation";
import { bookingEngine } from "@/services/bookingEngine.service";

// A guest asks to book a property. The body carries only what the guest chose (property, dates, guests, message).
// Price, host, guest identity, status and expiry are all decided on the server and cannot be sent.
export async function POST(request) {
  const { user, error } = await guardApi(request, { write: true, roles: ["guest", "host"], verified: true });
  if (error) return error;

  const { values, errors } = validate(createBookingSchema, (await readJson(request)) ?? {});
  if (!values) return json({ message: Object.values(errors)[0] ?? "Please check your request.", errors }, 400);

  try {
    const booking = await bookingEngine.createRequest(user, values);
    return json({ booking: { id: booking.id, reference: booking.reference, status: booking.status } }, booking.isNew ? 201 : 200);
  } catch (err) {
    return fail(err);
  }
}