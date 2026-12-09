// src/lib/host/access.js
import "server-only";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { ROLE_HOME } from "@/lib/auth/roles";

// Every host page calls this. It verifies the session cookie, revocation, account status, a verified email
// and the "host" role on the server. Guests (including applicants who are not approved yet) are sent to the
// application page; other roles go to their own dashboard.
export async function requireHost(next) {
  const user = await requireUser({ next, verified: true });
  if (user.role !== "host") redirect(user.role === "guest" ? "/become-a-host" : ROLE_HOME[user.role] ?? "/");
  return user;
}