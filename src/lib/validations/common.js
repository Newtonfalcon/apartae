import { z } from "zod";

export const searchSchema = z.object({
  location: z.string().trim().optional(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  guests: z.coerce.number().int().min(1).optional(),
});
