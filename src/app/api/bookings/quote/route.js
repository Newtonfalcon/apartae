// src/app/api/bookings/quote/route.js
import { fail, json, readJson } from "@/lib/auth/api";
import { quoteSchema, validate } from "@/lib/bookings/validation";
import { quoteService } from "@/services/quote.service";

// Public, read-only: price and availability for a published listing. Safe to call without logging in.
export async function POST(request) {
  const { values, errors } = validate(quoteSchema, (await readJson(request)) ?? {});
  if (!values) return json({ ok: false, message: Object.values(errors)[0] ?? "Check your dates." }, 400);
  try {
    return json(await quoteService.quote(values));
  } catch (err) {
    return fail(err);
  }
}