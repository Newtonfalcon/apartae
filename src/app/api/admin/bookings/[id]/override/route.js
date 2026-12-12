// src/app/api/admin/bookings/[id]/override/route.js
import { adminAction } from "@/lib/admin/route";
import { bookingOverrideSchema } from "@/lib/admin/validation";
import { adminBookingService } from "@/services/adminBooking.service";

export async function POST(request, { params }) {
  const { id } = await params;
  return adminAction(request, { id, schema: bookingOverrideSchema, run: (admin, v) => adminBookingService.override(admin, id, v) });
}