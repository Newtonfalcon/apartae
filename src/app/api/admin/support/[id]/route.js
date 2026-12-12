// src/app/api/admin/support/[id]/route.js
import { adminAction } from "@/lib/admin/route";
import { supportUpdateSchema } from "@/lib/admin/validation";
import { adminSupportService } from "@/services/adminSupport.service";

export async function PATCH(request, { params }) {
  const { id } = await params;
  return adminAction(request, { id, schema: supportUpdateSchema, run: (admin, v) => adminSupportService.update(admin, id, v) });
}