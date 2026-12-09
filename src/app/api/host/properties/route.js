// src/app/api/host/properties/route.js
import { fail, guardApi, json, readJson } from "@/lib/auth/api";
import { basicSchema, pickStep, validate } from "@/lib/host/validation";
import { propertyService } from "@/services/property.service";

// Step 1 creates the draft. hostId and status are set by the server, never read from the body.
export async function POST(request) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"], verified: true });
  if (error) return error;

  const body = await readJson(request);
  const { values, errors } = validate(basicSchema, pickStep("basic", body?.values));
  if (!values) return json({ message: "Please check the form.", errors }, 400);

  try {
    return json({ property: await propertyService.create(user.uid, values) }, 201);
  } catch (err) {
    return fail(err);
  }
}