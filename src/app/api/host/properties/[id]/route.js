// src/app/api/host/properties/[id]/route.js
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { STEP_SCHEMAS, pickStep, validate } from "@/lib/host/validation";
import { propertyService } from "@/services/property.service";

// Saves ONE wizard step. Only that step's fields are read, so status, hostId, slug and images cannot be set here.
export async function PATCH(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"], verified: true });
  if (error) return error;

  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Property not found." }, 404);
  const body = await readJson(request);
  const schema = STEP_SCHEMAS[body?.step];
  if (!schema) return json({ message: "Unknown step." }, 400);

  const { values, errors } = validate(schema, pickStep(body.step, body.values));
  if (!values) return json({ message: "Please check the form.", errors }, 400);

  try {
    return json(await propertyService.saveStep(user.uid, id, values));
  } catch (err) {
    return fail(err);
  }
}