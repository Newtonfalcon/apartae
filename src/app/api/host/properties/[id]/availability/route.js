// src/app/api/host/properties/[id]/availability/route.js
import { fail, guardApi, isDocId, json, readJson } from "@/lib/auth/api";
import { availabilitySchema, validate } from "@/lib/bookings/validation";
import { availabilityService } from "@/services/availability.service";

// Hosts block or unblock dates on their own property. Held and booked nights can never be changed from here.
export async function POST(request, { params }) {
  const { user, error } = await guardApi(request, { write: true, roles: ["host"], verified: true });
  if (error) return error;
  const { id } = await params;
  if (!isDocId(id)) return json({ message: "Property not found." }, 404);
  const { values, errors } = validate(availabilitySchema, (await readJson(request)) ?? {});
  if (!values) return json({ message: Object.values(errors)[0] ?? "Please check the dates.", errors }, 400);
  try {
    const result = values.action === "block" ? await availabilityService.block(user, id, values) : await availabilityService.unblock(user, id, values);
    return json(result);
  } catch (err) {
    return fail(err);
  }
}