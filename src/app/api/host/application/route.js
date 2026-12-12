// src/app/api/host/application/route.js
import { fail, guardApi, json, readJson } from "@/lib/auth/api";
import { applicationSchema, validate } from "@/lib/host/validation";
import { adminSettingsService } from "@/services/adminSettings.service";
import { hostApplicationService } from "@/services/hostApplication.service";

export async function POST(request) {
  // Only guests can apply, and only with a verified email. Identity always comes from the session.
  const { user, error } = await guardApi(request, { write: true, roles: ["guest"], verified: true });
  if (error) return error;

  if (!(await adminSettingsService.get()).acceptingHostApplications) {
    return json({ message: "We are not accepting new host applications right now. Please check back soon." }, 403);
  }

  const body = await readJson(request);
  const { values, errors } = validate(applicationSchema, body?.values ?? body ?? {});
  if (!values) return json({ message: "Please check the form.", errors }, 400);

  try {
    return json({ application: await hostApplicationService.submit(user, values) }, 201);
  } catch (err) {
    return fail(err, "We could not submit your application. Please try again.");
  }
}