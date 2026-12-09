// src/app/api/host/support/route.js
import { fail, guardApi, json, readJson } from "@/lib/auth/api";
import { supportSchema, validate } from "@/lib/guest/validation";
import { guestService } from "@/services/guest.service";

export async function POST(request) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"] });
  if (error) return error;

  const body = await readJson(request);
  const { values, errors } = validate(supportSchema, { subject: body?.subject, message: body?.message, bookingId: "" });
  if (!values) return json({ message: "Please check the form.", errors }, 400);

  try {
    return json(await guestService.createSupportRequest(user, values), 201);
  } catch (err) {
    return fail(err, "We could not send your request. Please try again.");
  }
}