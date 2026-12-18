// src/app/api/guest/bookings/[id]/cancel/route.js
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { cancelSchema, validate } from "@/lib/bookings/validation";
import { bookingEngine } from "@/services/bookingEngine.service";

// A guest cancels their own pending request or unpaid hold. Ownership and eligibility are checked in the transaction.
export async function POST(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["guest", "host"] });
  if (error) return error;
  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Booking not found." }, 404);
  const { values } = validate(cancelSchema, (await readJson(request)) ?? {});
  try {
    return json({ booking: await bookingEngine.guestCancel(user, id, values?.reason ?? "") });
  } catch (err) {
    return fail(err);
  }
}