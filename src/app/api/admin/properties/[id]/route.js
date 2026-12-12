// src/app/api/admin/properties/[id]/route.js
// The only way to publish, reject, suspend, restore or archive a listing. Admin-only, validated, audited.
import { adminAction } from "@/lib/admin/route";
import { propertyActionSchema } from "@/lib/admin/validation";
import { adminPropertyService } from "@/services/adminProperty.service";

export async function PATCH(request, { params }) {
  const { id } = await params;
  return adminAction(request, { id, schema: propertyActionSchema, run: (admin, v) => adminPropertyService.act(admin, id, v) });
}