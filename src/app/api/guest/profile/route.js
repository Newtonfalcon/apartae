// src/app/api/guest/profile/route.js
import { guardApi, json } from "@/lib/auth/api";
import { profileSchema, validate } from "@/lib/auth/auth.validation";
import { guestService } from "@/services/guest.service";

export async function PATCH(request) {
  const { user, error } = await guardApi(request, { write: true, roles: ["guest"] });
  if (error) return error;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ message: "Invalid request." }, 400);
  }
  // Only fullName is read from the body: uid, role, email and status come from the session.
  const { values, errors } = validate(profileSchema, { fullName: body?.fullName });
  if (!values) return json({ message: errors.fullName ?? "Invalid name.", errors }, 400);

  return json({ user: await guestService.updateName(user.uid, values.fullName) });
}