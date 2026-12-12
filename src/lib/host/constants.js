// src/lib/host/constants.js
// Shared (client + server) host and property definitions.

export const PROPERTY_TYPES = [
  ["apartment", "Apartment"],
  ["serviced_apartment", "Serviced apartment"],
  ["studio", "Studio"],
  ["penthouse", "Penthouse"],
  ["duplex", "Duplex"],
  ["house", "House"],
];
export const PROPERTY_TYPE_KEYS = PROPERTY_TYPES.map(([k]) => k);
export const PROPERTY_TYPE_LABEL = Object.fromEntries(PROPERTY_TYPES);

export const AMENITIES = [
  ["wifi", "Wi-Fi"],
  ["ac", "Air conditioning"],
  ["power", "24/7 power or backup generator"],
  ["parking", "Free parking"],
  ["kitchen", "Equipped kitchen"],
  ["washer", "Washing machine"],
  ["pool", "Swimming pool"],
  ["gym", "Gym"],
  ["security", "24/7 security"],
  ["cctv", "CCTV"],
  ["elevator", "Elevator"],
  ["tv", "Smart TV"],
  ["workspace", "Dedicated workspace"],
  ["water_heater", "Hot water"],
  ["borehole", "Borehole water"],
  ["balcony", "Balcony"],
];
export const AMENITY_KEYS = AMENITIES.map(([k]) => k);
export const AMENITY_LABEL = Object.fromEntries(AMENITIES);

export const LAGOS_AREAS = ["Lekki", "Victoria Island", "Ikoyi", "Ikeja", "Ajah", "Yaba", "Surulere", "Gbagada"];

export const MIN_IMAGES = 3;
export const MAX_IMAGES = 20;
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const MAX_PROPERTIES_PER_HOST = 50;

// Property statuses. `approval` is what the host sees as the approval state.
export const PROPERTY_STATUS = {
  draft: { label: "Draft", approval: "Not submitted", tone: "pending" },
  pending_review: { label: "In review", approval: "Awaiting approval", tone: "attention" },
  published: { label: "Published", approval: "Approved", tone: "good" },
  rejected: { label: "Rejected", approval: "Not approved", tone: "bad" },
  suspended: { label: "Suspended", approval: "Suspended", tone: "bad" },
  archived: { label: "Archived", approval: "Archived", tone: "neutral" },
};
export const PROPERTY_STATUS_KEYS = Object.keys(PROPERTY_STATUS);

export const APPLICATION_STATUS = {
  pending: { label: "Pending", tone: "pending", text: "We have received your application and will review it shortly." },
  under_review: { label: "Under review", tone: "attention", text: "Our team is reviewing your application." },
  approved: { label: "Approved", tone: "good", text: "Your application was approved. Your host dashboard is ready." },
  rejected: { label: "Not approved", tone: "bad", text: "We could not approve this application. You can update your details and apply again." },
};

// Editing any of these on a live or rejected listing sends it back for admin review.
export const REVIEW_FIELDS = ["title", "propertyType", "description", "state", "city", "area", "address", "latitude", "longitude", "bedrooms", "bathrooms", "maxGuests", "amenities"];

// Fields a host can set per wizard step. Status, hostId and review fields are never in this list.
export const STEP_FIELDS = {
  basic: ["title", "propertyType", "description"],
  location: ["state", "city", "area", "address", "latitude", "longitude"],
  details: ["bedrooms", "bathrooms", "maxGuests", "amenities"],
  pricing: ["nightlyPrice", "cleaningFee", "minNights"],
  rules: ["checkIn", "checkOut", "houseRules", "cancellationPolicy"],
};

export const STEPS = [
  { key: "basic", label: "Basics" },
  { key: "location", label: "Location" },
  { key: "details", label: "Details" },
  { key: "photos", label: "Photos" },
  { key: "pricing", label: "Pricing" },
  { key: "rules", label: "Rules" },
  { key: "review", label: "Review" },
];

// Allowed admin transitions. Hosts can never perform these.
export const PROPERTY_REVIEW_TRANSITIONS = {
  pending_review: ["published", "rejected"],
  published: ["suspended"],
  suspended: ["published"],
};
export const APPLICATION_REVIEW_TRANSITIONS = {
  pending: ["under_review", "approved", "rejected"],
  under_review: ["approved", "rejected"],
};