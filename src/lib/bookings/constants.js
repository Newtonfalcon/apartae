// src/lib/bookings/constants.js
// Shared booking-engine constants (client + server). No secrets.

export const HOLD_MINUTES = 30;          // how long an accepted request holds its nights while the guest pays
export const WARN_BEFORE_EXPIRY_MINUTES = 10;
export const MAX_STAY_NIGHTS = 60;       // hard ceiling; the admin setting maxBookingNights can only lower it
export const MAX_BLOCK_NIGHTS = 180;     // longest range a host can block in one action
export const MESSAGE_MAX = 500;
export const REASON_MAX = 300;

// Inventory states stored in properties/{id}/nights/{date}. A missing document means "available".
export const NIGHT_STATUS = ["available", "held", "booked", "blocked"];

// Events the notification service understands.
export const NOTIFICATION_EVENTS = [
  "booking.requested",      // guest submitted a request
  "booking.new_request",    // host has a new request
  "booking.accepted",       // host accepted
  "booking.declined",       // host declined
  "booking.hold_expiring",  // hold is about to expire
  "booking.expired",        // request or hold expired
  "booking.payment_verified",
  "booking.cancelled",
];