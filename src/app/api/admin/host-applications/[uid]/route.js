// src/app/api/admin/host-applications/[uid]/route.js
// Admin-only. Approving an application grants the host role. There is no UI for this yet (admin stage).
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { applicationReviewSchema, validate } from "@/lib/host/validation";
import { hostApplicationService } from "@/services/hostApplication.service";

export async function PATCH(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["admin"], verified: true });
  if (error) return error;

  const { uid } = await params;
  if (!isDocId(uid)) return json({ message: "Application not found." }, 404);
  const { values, errors } = validate(applicationReviewSchema, await readJson(request) ?? {});
  if (!values) return json({ message: errors.decision ?? "Invalid request.", errors }, 400);

  try {
    return json({ application: await hostApplicationService.review(user, uid, values) });
  } catch (err) {
    return fail(err);
  }
}