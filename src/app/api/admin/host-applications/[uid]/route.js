// src/app/api/admin/host-applications/[uid]/route.js
// Approve, reject or mark under review. Approval grants the host role server-side. Rejection needs a reason.
import { adminAction } from "@/lib/admin/route";
import { applicationDecisionSchema } from "@/lib/admin/validation";
import { hostApplicationService } from "@/services/hostApplication.service";

export async function PATCH(request, { params }) {
  const { uid } = await params;
  return adminAction(request, { id: uid, schema: applicationDecisionSchema, run: async (admin, v) => ({ application: await hostApplicationService.review(admin, uid, v) }) });
}