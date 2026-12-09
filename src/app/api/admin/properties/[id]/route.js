// src/app/api/admin/properties/[id]/route.js
// Admin-only publication decisions. Hosts cannot publish, approve or reinstate their own listings.
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { propertyReviewSchema, validate } from "@/lib/host/validation";
import { propertyService } from "@/services/property.service";

export async function PATCH(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["admin"], verified: true });
  if (error) return error;

  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Property not found." }, 404);
  const { values, errors } = validate(propertyReviewSchema, await readJson(request) ?? {});
  if (!values) return json({ message: errors.decision ?? "Invalid request.", errors }, 400);

  try {
    const property = await propertyService.review(user, id, values);
    return json({ property: { id: property.id, status: property.status } });
  } catch (err) {
    return fail(err);
  }
}