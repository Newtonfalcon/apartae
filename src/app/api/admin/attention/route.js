// src/app/api/admin/attention/route.js
// Header notification dot: live count of pending host applications, property reviews and open support requests.
import { connection } from "next/server";
import { fail, guardApi, json } from "@/lib/auth/api";
import { adminService } from "@/services/admin.service";

export async function GET(request) {
  await connection();
  const { error } = await guardApi(request, { roles: ["admin"] });
  if (error) return error;
  try {
    const a = await adminService.attention();
    return json({ count: a.total, ...a });
  } catch (err) {
    return fail(err);
  }
}