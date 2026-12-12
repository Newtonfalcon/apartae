// src/app/api/admin/reviews/[id]/route.js
import { adminAction } from "@/lib/admin/route";
import { reviewActionSchema } from "@/lib/admin/validation";
import { adminReviewService } from "@/services/adminReview.service";

export async function POST(request, { params }) {
  const { id } = await params;
  return adminAction(request, { id, schema: reviewActionSchema, run: (admin, v) => adminReviewService.moderate(admin, id, v) });
}