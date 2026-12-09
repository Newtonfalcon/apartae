// src/lib/account/handlers.js
// Profile handlers shared by the guest and host dashboards. Each route passes the roles it allows.
import "server-only";
import { guardApi, json } from "@/lib/auth/api";
import { profileSchema, validate } from "@/lib/auth/auth.validation";
import { isImageKitConfigured, uploadAvatar } from "@/lib/imagekit/server";
import { AVATAR_MAX_BYTES, sniffImage } from "@/lib/guest/validation";
import { userService } from "@/services/user.service";

export async function updateNameHandler(request, roles) {
  const { user, error } = await guardApi(request, { write: true, roles });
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
  return json({ user: await userService.updateFullName(user.uid, values.fullName) });
}

export async function uploadAvatarHandler(request, roles) {
  const { user, error } = await guardApi(request, { write: true, roles });
  if (error) return error;

  if (!isImageKitConfigured()) return json({ message: "Photo uploads are not configured yet." }, 503);

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > AVATAR_MAX_BYTES + 64 * 1024) return json({ message: "Choose an image under 2 MB." }, 413);

  let file;
  try {
    file = (await request.formData()).get("photo");
  } catch {
    return json({ message: "Invalid upload." }, 400);
  }
  if (!(file instanceof File)) return json({ message: "Choose an image to upload." }, 400);
  if (file.size > AVATAR_MAX_BYTES) return json({ message: "Choose an image under 2 MB." }, 413);

  const buffer = Buffer.from(await file.arrayBuffer());
  const image = sniffImage(buffer); // real file signature: JPEG, PNG or WebP only
  if (!image) return json({ message: "Use a JPEG, PNG or WebP image." }, 415);

  try {
    const url = await uploadAvatar(user.uid, buffer, image.ext);
    return json({ user: await userService.updatePhotoURL(user.uid, url) });
  } catch (err) {
    console.error("Avatar upload failed:", err?.status ?? err?.message);
    return json({ message: "We could not upload your photo. Please try again." }, 502);
  }
}