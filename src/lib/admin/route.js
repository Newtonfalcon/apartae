// src/lib/admin/route.js
// One wrapper for every admin mutation so each route enforces identical checks:
// same-origin, valid session, admin role (from the server profile), verified email, validated body.
import "server-only";
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { validate } from "@/lib/auth/auth.validation";

export async function adminAction(request, { id, schema, run }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["admin"], verified: true });
  if (error) return error;
  if (id !== undefined && !isDocId(id)) return json({ message: "Not found." }, 404);

  let values = {};
  if (schema) {
    const result = validate(schema, (await readJson(request)) ?? {});
    if (!result.values) return json({ message: Object.values(result.errors)[0] ?? "Invalid request.", errors: result.errors }, 400);
    values = result.values;
  }
  try {
    return json(await run(user, values));
  } catch (err) {
    return fail(err);
  }
}