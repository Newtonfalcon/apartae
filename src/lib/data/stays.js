// Sample data for the UI. Replace with propertyService once Firestore is wired up.
// Set `cover` to an ImageKit or /public path to show a real photograph.

export const areas = [
  { name: "Lekki", slug: "lekki", count: 42, tone: 0 },
  { name: "Victoria Island", slug: "victoria-island", count: 31, tone: 1 },
  { name: "Ikoyi", slug: "ikoyi", count: 24, tone: 2 },
  { name: "Ikeja", slug: "ikeja", count: 19, tone: 3 },
  { name: "Ajah", slug: "ajah", count: 17, tone: 1 },
  { name: "Yaba", slug: "yaba", count: 12, tone: 0 },
  { name: "Surulere", slug: "surulere", count: 9, tone: 2 },
  { name: "Gbagada", slug: "gbagada", count: 8, tone: 3 },
];

export const stays = [
  { slug: "palm-court-two-bedroom", title: "Palm Court two-bedroom", area: "Lekki", type: "Apartment", bedrooms: 2, bathrooms: 2, guests: 4, price: 85000, verified: true, cover: null, tone: 0 },
  { slug: "admiralty-waterfront-suite", title: "Admiralty waterfront suite", area: "Victoria Island", type: "Serviced apartment", bedrooms: 1, bathrooms: 1, guests: 2, price: 120000, verified: true, cover: null, tone: 1 },
  { slug: "bourdillon-garden-flat", title: "Bourdillon garden flat", area: "Ikoyi", type: "Apartment", bedrooms: 3, bathrooms: 3, guests: 6, price: 180000, verified: true, cover: null, tone: 2 },
  { slug: "allen-avenue-studio", title: "Allen Avenue studio", area: "Ikeja", type: "Studio", bedrooms: 1, bathrooms: 1, guests: 2, price: 55000, verified: false, cover: null, tone: 3 },
  { slug: "chevron-drive-loft", title: "Chevron Drive loft", area: "Lekki", type: "Apartment", bedrooms: 2, bathrooms: 2, guests: 4, price: 95000, verified: true, cover: null, tone: 2 },
  { slug: "sabo-corner-one-bed", title: "Sabo corner one-bed", area: "Yaba", type: "Apartment", bedrooms: 1, bathrooms: 1, guests: 2, price: 48000, verified: false, cover: null, tone: 1 },
];
