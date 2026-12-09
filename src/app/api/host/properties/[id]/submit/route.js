// src/app/api/host/properties/[id]/submit/route.js
import { fail, guardApi, isDocId, json } from "@/lib/auth/api";
import { propertyService } from "@/services/property.service";

// Submitting only ever moves a complete draft/rejected listing to pending_review. Publishing is admin-only.
export async function POST(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"], verified: true });
  if (error) return error;

  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Property not found." }, 404);
  try {
    return json({ property: await propertyService.submit(user.uid, id) });
  } catch (err) {
    return fail(err);
  }
}