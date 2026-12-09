// src/lib/bookings/format.js
// Shared (client + server) booking status, date and grouping helpers.

export const STATUS = {
  pending: { label: "Pending", tone: "pending", timeline: "Request sent" },
  awaiting_payment: { label: "Awaiting payment", tone: "attention", timeline: "Request accepted, awaiting payment" },
  confirmed: { label: "Confirmed", tone: "good", timeline: "Booking confirmed" },
  declined: { label: "Declined", tone: "bad", timeline: "Request declined" },
  expired: { label: "Expired", tone: "neutral", timeline: "Request expired" },
  cancelled: { label: "Cancelled", tone: "bad", timeline: "Booking cancelled" },
  completed: { label: "Completed", tone: "neutral", timeline: "Stay completed" },
};

export const STATUS_KEYS = Object.keys(STATUS);

export const NEXT_STEP = {
  pending: "Your request has been sent. The host or the Apartae team will review availability before anything is charged.",
  awaiting_payment: "Your request was accepted. Payment is the next step. Online payment is not available in your dashboard yet, so contact support to complete this booking.",
  confirmed: "Your stay is confirmed. Contact support if you need to change anything about it.",
  declined: "The host could not accommodate these dates. Explore other stays to find a good alternative.",
  expired: "This request expired before it was confirmed. You can send a new request from the property page.",
  cancelled: "This booking was cancelled.",
  completed: "This stay is complete. We hope you enjoyed it.",
};

// Dates are stored as "YYYY-MM-DD" strings, so they never shift with time zones.
export function todayInLagos() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const formatDate = (iso) => dateFormat.format(new Date(`${iso}T00:00:00Z`));
export const formatRange = (from, to) => `${formatDate(from)} to ${formatDate(to)}`;

const stampFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
export const formatStamp = (iso) => (iso ? stampFormat.format(new Date(iso)) : "");

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
export const formatDay = (iso) => (iso ? dayFormat.format(new Date(iso)) : "");

export const needsAttention = (booking) => booking.status === "awaiting_payment";

// An upcoming stay is accepted or confirmed and has not ended yet.
export const isUpcoming = (booking, today) => ["awaiting_payment", "confirmed"].includes(booking.status) && booking.checkOut >= today;

export function nextUpcoming(bookings, today) {
  return bookings.filter((b) => isUpcoming(b, today)).sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0] ?? null;
}

// Timeline from stored history, or a minimal one built from the timestamps we have.
export function buildTimeline(booking) {
  if (booking.statusHistory?.length) return booking.statusHistory;
  const events = [{ status: "pending", at: booking.createdAt }];
  if (booking.status !== "pending") events.push({ status: booking.status, at: booking.updatedAt });
  return events;
}