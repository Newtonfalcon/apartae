// src/app/api/host/properties/[id]/images/route.js
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { IMAGE_MAX_BYTES } from "@/lib/host/constants";
import { imageOrderSchema, validate } from "@/lib/host/validation";
import { sniffImage } from "@/lib/guest/validation";
import { deleteImageFile, isImageKitConfigured, uploadPropertyImage } from "@/lib/imagekit/server";
import { propertyService } from "@/services/property.service";

// One photo per request (so the browser can show per-file progress). The ImageKit private key,
// the destination folder and the stored url/fileId are all handled here, never by the client.
export async function POST(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"], verified: true });
  if (error) return error;

  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Property not found." }, 404);
  if (!isImageKitConfigured()) return json({ message: "Photo uploads are not configured yet." }, 503);

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > IMAGE_MAX_BYTES + 64 * 1024) return json({ message: "Each photo must be under 5 MB." }, 413);

  try {
    await propertyService.assertCanAddImage(user.uid, id); // ownership + count before any upload

    let file;
    try {
      file = (await request.formData()).get("photo");
    } catch {
      return json({ message: "Invalid upload." }, 400);
    }
    if (!(file instanceof File)) return json({ message: "Choose a photo to upload." }, 400);
    if (file.size > IMAGE_MAX_BYTES) return json({ message: "Each photo must be under 5 MB." }, 413);

    const buffer = Buffer.from(await file.arrayBuffer());
    const image = sniffImage(buffer); // real signature: JPEG, PNG or WebP only
    if (!image) return json({ message: "Use JPEG, PNG or WebP photos." }, 415);

    const uploaded = await uploadPropertyImage(user.uid, id, buffer, image.ext);
    try {
      return json(await propertyService.addImage(user.uid, id, { ...uploaded, name: file.name.slice(0, 120), size: file.size }), 201);
    } catch (err) {
      await deleteImageFile(uploaded.fileId); // lost a race (limit/ownership): do not orphan the file
      throw err;
    }
  } catch (err) {
    return fail(err, "We could not upload that photo. Please try again.");
  }
}

// Reorder and remove. The first id becomes the cover photo.
export async function PATCH(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"], verified: true });
  if (error) return error;

  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Property not found." }, 404);
  const { values } = validate(imageOrderSchema, (await readJson(request)) ?? {});
  if (!values) return json({ message: "Invalid photo order." }, 400);

  try {
    const { property, removedFileIds } = await propertyService.setImageOrder(user.uid, id, values.order);
    await Promise.allSettled(removedFileIds.map(deleteImageFile));
    return json({ property });
  } catch (err) {
    return fail(err);
  }
}