// src/lib/bookings/status.js
// The booking state machine. Every status change on the server goes through assertTransition, so an
// invalid move is rejected no matter which route, role or script asks for it.

export const TRANSITIONS = {
  pending: ["awaiting_payment", "declined", "cancelled", "expired"], // pending -> expired: unanswered request timed out
  awaiting_payment: ["confirmed", "expired", "cancelled"],
  confirmed: ["cancelled", "completed"],
  declined: [],
  expired: [],
  cancelled: [],
  completed: [],
};

export const canTransition = (from, to) => (TRANSITIONS[from] ?? []).includes(to);

// Statuses in which a booking owns inventory (held or booked nights).
export const OWNS_NIGHTS = ["awaiting_payment", "confirmed"];
export const ACTIVE = ["pending", "awaiting_payment"];

export function transitionError(from, to) {
  return `A ${String(from).replace("_", " ")} booking cannot become ${String(to).replace("_", " ")}.`;
}

// Status history entry: previous status, new status, who did it, and why.
export function historyEntry({ from, to, actor, reason = null, at }) {
  return { status: to, from, at, by: actor.uid ?? null, role: actor.role, reason: reason || null };
}