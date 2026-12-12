// src/app/api/admin/featured/[id]/route.js
import { adminAction } from "@/lib/admin/route";
import { featuredSchema } from "@/lib/admin/validation";
import { adminFeaturedService } from "@/services/adminFeatured.service";

export async function PUT(request, { params }) {
  const { id } = await params;
  return adminAction(request, { id, schema: featuredSchema, run: (admin, v) => adminFeaturedService.set(admin, id, v) });
}