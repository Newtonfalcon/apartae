// src/lib/admin/access.js
import "server-only";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { ROLE_HOME } from "@/lib/auth/roles";

// Every admin page calls this. The role is read from the server-side profile on every request
// (never from the browser), together with session validity, revocation, account status and verified email.
// Anyone who is not an admin is sent to their own dashboard.
export async function requireAdmin(next) {
  const user = await requireUser({ next, verified: true });
  if (user.role !== "admin") redirect(ROLE_HOME[user.role] ?? "/");
  return user;
}