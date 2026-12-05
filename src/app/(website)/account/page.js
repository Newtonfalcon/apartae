// src/app/(website)/account/page.js
import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";

export const metadata = { title: "My account" };

export default function Page() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-7xl px-5 py-16 text-mute sm:px-8">Loading…</p>}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  // Verified on the server on every request: session cookie, revocation, account status and role.
  const user = await requireRole(["guest", "host", "admin"], { next: "/account", verified: false });
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
      <h1 className="display text-4xl">My account</h1>
      <p className="mt-3 text-mute">Signed in as {user.fullName} ({user.email}).</p>
      <p className="mt-1 text-mute">Role: {user.role}</p>
      {!user.emailVerified && (
        <p className="mt-6 max-w-xl rounded-xl bg-sand p-4">Your email is not verified yet. <Link href="/verify-email" className="font-medium underline underline-offset-4">Verify it</Link> to unlock every account feature.</p>
      )}
      <p className="mt-8 text-mute">Bookings and saved properties arrive in a later stage.</p>
    </main>
  );
}