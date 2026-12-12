// src/lib/admin/constants.js
// Shared (client + server) admin definitions.

export const ROLE_LABEL = { guest: "Guest", host: "Host", admin: "Admin" };

export const USER_STATUS = {
  active: { label: "Active", tone: "good" },
  suspended: { label: "Suspended", tone: "bad" },
};

export const SUPPORT_STATUS = {
  open: { label: "Open", tone: "pending" },
  in_progress: { label: "In progress", tone: "attention" },
  resolved: { label: "Resolved", tone: "good" },
  closed: { label: "Closed", tone: "neutral" },
};
export const SUPPORT_STATUS_KEYS = Object.keys(SUPPORT_STATUS);

export const REVIEW_STATUS = {
  visible: { label: "Visible", tone: "good" },
  hidden: { label: "Hidden", tone: "bad" },
};

export const APPLICATION_STATUS_KEYS = ["pending", "under_review", "approved", "rejected"];

// Admin actions on a property: allowed source statuses, and whether a written reason is required.
export const PROPERTY_ACTIONS = {
  approve: { label: "Approve and publish", from: ["pending_review"], to: "published", reason: false },
  reject: { label: "Reject", from: ["pending_review"], to: "rejected", reason: true },
  request_corrections: { label: "Request corrections", from: ["pending_review"], to: "rejected", reason: true },
  suspend: { label: "Suspend", from: ["published"], to: "suspended", reason: true },
  restore: { label: "Restore", from: ["suspended", "archived"], to: null, reason: false }, // suspended -> published, archived -> draft
  archive: { label: "Archive", from: ["draft", "pending_review", "published", "rejected", "suspended"], to: "archived", reason: true },
};

// Booking status overrides never move a booking to a payment-driven state (awaiting_payment, confirmed, completed).
export const BOOKING_OVERRIDES = {
  pending: ["declined", "cancelled", "expired"],
  awaiting_payment: ["cancelled", "expired"],
  confirmed: ["cancelled"],
};

export const DEFAULT_SETTINGS = {
  platformName: "Apartae",
  contactEmail: "hello@apartae.com",
  supportEmail: "hello@apartae.com",
  supportPhone: "",
  city: "Lagos",
  acceptingHostApplications: true,
  bookingRequestExpiryHours: 24,
  maxBookingNights: 30,
  serviceFeePercent: 0,
  maxFeatured: 8,
  featuredDefaultDays: 30,
};

export const LIST_LIMIT = 50;
