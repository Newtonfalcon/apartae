// src/app/api/guest/support/route.js
import { guardApi, json } from "@/lib/auth/api";
import { AuthError } from "@/lib/auth/errors";
import { supportSchema, validate } from "@/lib/guest/validation";
import { guestService } from "@/services/guest.service";

export async function POST(request) {
  const { user, error } = await guardApi(request, { write: true, roles: ["guest"] });
  if (error) return error;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ message: "Invalid request." }, 400);
  }
  const { values, errors } = validate(supportSchema, { subject: body?.subject, message: body?.message, bookingId: body?.bookingId ?? "" });
  if (!values) return json({ message: "Please check the form.", errors }, 400);

  try {
    return json(await guestService.createSupportRequest(user, values), 201);
  } catch (err) {
    if (err instanceof AuthError) return json({ message: err.message }, err.status);
    console.error("Support request failed:", err?.code ?? err?.message);
    return json({ message: "We could not send your request. Please try again." }, 500);
  }
}