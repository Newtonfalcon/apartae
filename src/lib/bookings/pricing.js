// src/lib/bookings/pricing.js
// The ONLY place a booking price is calculated. Runs on the server from the property's current price and the
// platform settings. A price sent by a browser is never read. All amounts are whole naira.

const whole = (n) => Number.isInteger(n) && n >= 0;

export function computePricing({ nightlyPrice, nights, cleaningFee = 0, serviceFeePercent = 0, discount = 0 }) {
  if (![nightlyPrice, nights, cleaningFee, discount].every(whole) || nights < 1) throw new Error("Invalid pricing input.");
  if (!(serviceFeePercent >= 0 && serviceFeePercent <= 100)) throw new Error("Invalid service fee.");
  const subtotal = nightlyPrice * nights;
  const serviceFee = Math.round((subtotal * serviceFeePercent) / 100);
  const total = subtotal + cleaningFee + serviceFee - discount;
  if (total < 0) throw new Error("Invalid total.");
  return { currency: "NGN", nightlyRate: nightlyPrice, nights, subtotal, cleaningFee, serviceFee, discount, total };
}