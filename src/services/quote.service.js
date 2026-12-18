// src/services/quote.service.js
// Read-only price and availability quote for the public booking form. It uses exactly the same rules and the same
// pricing function as booking creation, so the number a guest sees is the number the server will charge. The
// booking transaction remains the final authority on availability.
import "server-only";
import { getDb } from "@/lib/server/db";
import { todayInLagos } from "@/lib/bookings/format";
import { validateStay } from "@/lib/bookings/dates";
import { computePricing } from "@/lib/bookings/pricing";
import { adminSettingsService } from "./adminSettings.service";
import { availabilityService } from "./availability.service";

export const quoteService = {
  async quote({ propertyId, checkIn, checkOut, guests }) {
    const snap = await getDb().collection("properties").doc(propertyId).get();
    const p = snap.exists ? snap.data() : null;
    if (!p || p.status !== "published" || !Number.isInteger(p.nightlyPrice)) return { ok: false, code: "property-unavailable", message: "This property is not available to book." };

    const settings = await adminSettingsService.get();
    const stay = validateStay({ checkIn, checkOut, today: todayInLagos(), minNights: p.minNights ?? 1, maxNights: settings.maxBookingNights });
    if (!stay.ok) return { ok: false, code: stay.code, message: stay.message };
    if (guests > p.maxGuests) return { ok: false, code: "capacity", message: `This property sleeps up to ${p.maxGuests} ${p.maxGuests === 1 ? "guest" : "guests"}.` };

    const pricing = computePricing({ nightlyPrice: p.nightlyPrice, nights: stay.nights, cleaningFee: p.cleaningFee ?? 0, serviceFeePercent: settings.serviceFeePercent });
    const availability = await availabilityService.check(propertyId, checkIn, checkOut);
    return availability.available
      ? { ok: true, available: true, nights: stay.nights, pricing }
      : { ok: true, available: false, nights: stay.nights, pricing, code: "dates-unavailable", message: availability.message };
  },
};