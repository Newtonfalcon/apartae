// src/app/api/admin/host-applications/[uid]/notes/route.js
import { adminAction } from "@/lib/admin/route";
import { noteSchema } from "@/lib/admin/validation";
import { hostApplicationService } from "@/services/hostApplication.service";

export async function POST(request, { params }) {
  const { uid } = await params;
  return adminAction(request, { id: uid, schema: noteSchema, run: (admin, v) => hostApplicationService.addNote(admin, uid, v.text) });
}