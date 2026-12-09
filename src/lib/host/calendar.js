// src/lib/host/calendar.js
// Pure calendar helpers. A stay occupies the nights from check-in up to (not including) check-out.

const pad = (n) => String(n).padStart(2, "0");
export const toISO = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

export function parseMonth(value, fallbackISO) {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value ?? "") ?? /^(\d{4})-(\d{2})/.exec(fallbackISO);
  return { year: Number(m[1]), month: Number(m[2]) };
}

export function shiftMonth({ year, month }, delta) {
  const idx = year * 12 + (month - 1) + delta;
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 };
}

export const monthKey = ({ year, month }) => `${year}-${pad(month)}`;

export const monthLabel = ({ year, month }) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, 1)));

// Weeks start on Monday. Returns rows of 7 cells: { iso, day, inMonth }.
export function monthGrid({ year, month }) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [];
  for (let i = -lead; cells.length % 7 !== 0 || i < days; i++) {
    const d = new Date(Date.UTC(year, month - 1, 1 + i));
    cells.push({ iso: toISO(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()), day: d.getUTCDate(), inMonth: i >= 0 && i < days });
  }
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

const covers = (from, to, iso) => from <= iso && iso < to;

// booked: accepted or confirmed. pending: awaiting the host's answer. unavailable: blocked ranges.
export function dayState(iso, bookings, unavailable = []) {
  const state = { booked: false, pending: false, unavailable: false };
  for (const b of bookings) {
    if (!covers(b.checkIn, b.checkOut, iso)) continue;
    if (b.status === "pending") state.pending = true;
    else if (b.status === "awaiting_payment" || b.status === "confirmed") state.booked = true;
  }
  for (const r of unavailable) if (covers(r.from, r.to, iso)) state.unavailable = true;
  return state;
}

export const overlapsMonth = (b, { year, month }) => {
  const start = toISO(year, month, 1);
  const end = toISO(shiftMonth({ year, month }, 1).year, shiftMonth({ year, month }, 1).month, 1);
  return b.checkIn < end && start < b.checkOut;
};