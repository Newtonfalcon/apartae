// src/lib/bookings/dates.js
// Pure date helpers. Dates are "YYYY-MM-DD" calendar dates in Lagos. They are always handled as UTC midnight
// internally, so no local-timezone conversion can shift a night. Check-in is inclusive, check-out is exclusive.
import { MAX_STAY_NIGHTS } from "./constants";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;
const ms = (iso) => Date.parse(`${iso}T00:00:00Z`);

export function isIsoDate(value) {
  if (typeof value !== "string" || !ISO.test(value)) return false;
  const t = ms(value);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === value; // rejects 2026-02-31
}

export const addDays = (iso, n) => new Date(ms(iso) + n * DAY).toISOString().slice(0, 10);
export const countNights = (checkIn, checkOut) => Math.round((ms(checkOut) - ms(checkIn)) / DAY);

// The nights a stay occupies: check-in up to, but not including, check-out.
export function nightsBetween(checkIn, checkOut) {
  const n = countNights(checkIn, checkOut);
  return Array.from({ length: n }, (_, i) => addDays(checkIn, i));
}

// Returns { ok: true, nights } or { ok: false, code, message }. `today` is the Lagos date from the server.
export function validateStay({ checkIn, checkOut, today, minNights = 1, maxNights = MAX_STAY_NIGHTS }) {
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut)) return { ok: false, code: "invalid-dates", message: "Choose a valid check-in and check-out date." };
  if (checkIn < today) return { ok: false, code: "past-date", message: "Check-in cannot be in the past." };
  if (checkOut <= checkIn) return { ok: false, code: "invalid-range", message: "Check-out must be after check-in." };
  const nights = countNights(checkIn, checkOut);
  if (nights < minNights) return { ok: false, code: "min-stay", message: `The minimum stay is ${minNights} ${minNights === 1 ? "night" : "nights"}.` };
  const cap = Math.min(maxNights, MAX_STAY_NIGHTS);
  if (nights > cap) return { ok: false, code: "max-stay", message: `The maximum stay is ${cap} nights.` };
  return { ok: true, nights };
}