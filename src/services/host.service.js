// src/services/host.service.js
// Server-only host dashboard aggregates built from the host's own records.
import "server-only";
import { propertyService } from "./property.service";
import { hostBookingService } from "./hostBooking.service";

export const hostService = {
  async getOverview(hostId) {
    const [properties, bookings] = await Promise.all([propertyService.listForHost(hostId), hostBookingService.listForHost(hostId)]);
    return { properties, bookings };
  },
};
