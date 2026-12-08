// src/app/guest/bookings/[bookingId]/not-found.js
import EmptyState from "@/components/guest/EmptyState";

export default function BookingNotFound() {
  return <EmptyState title="Booking not found" text="This booking does not exist or is not on your account." href="/guest/bookings" cta="Back to my bookings" />;
}