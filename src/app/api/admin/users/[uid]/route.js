// src/app/api/admin/users/[uid]/route.js
// Suspend or reactivate an account. Roles can NOT be changed here: admin privileges are provisioned only
// from the server (scripts/set-role.mjs), so nobody can grant themselves or anyone else admin through the app.
import { adminAction } from "@/lib/admin/route";
import { userActionSchema } from "@/lib/admin/validation";
import { adminUserService } from "@/services/adminUser.service";

export async function POST(request, { params }) {
  const { uid } = await params;
  return adminAction(request, { id: uid, schema: userActionSchema, run: (admin, v) => adminUserService.setStatus(admin, uid, v) });
}