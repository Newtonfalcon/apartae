// src/app/host/bookings/[bookingId]/not-found.js
import EmptyState from "@/components/guest/EmptyState";

export default function HostBookingNotFound() {
  return <EmptyState title="Booking not found" text="This booking does not exist or is not for one of your properties." href="/host/bookings" cta="Back to booking requests" />;
}