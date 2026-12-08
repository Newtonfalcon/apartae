// src/app/api/guest/deletion-request/route.js
import { guardApi, json } from "@/lib/auth/api";
import { deletionSchema, validate } from "@/lib/guest/validation";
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
  const { values, errors } = validate(deletionSchema, { confirm: body?.confirm });
  if (!values) return json({ message: errors.confirm ?? "Confirmation required." }, 400);

  return json(await guestService.requestDeletion(user));
}