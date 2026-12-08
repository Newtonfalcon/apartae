// src/app/guest/settings/page.js
import { Suspense } from "react";
import Link from "next/link";
import AccountActions from "@/components/guest/AccountActions";
import DeletionRequest from "@/components/guest/DeletionRequest";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireRole } from "@/lib/auth/session";
import { guestService } from "@/services/guest.service";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireRole(["guest"], { next: "/guest/settings", verified: false });
  const deletion = await guestService.getDeletionRequest(user.uid);
  const info = [
    ["Name", user.fullName],
    ["Email", `${user.email} (${user.emailVerified ? "verified" : "not verified"})`],
    ["Account type", "Guest"],
  ];
  return (
    <div className="space-y-12">
      <section>
        <h2 className="heading text-[1.35rem]">Account information</h2>
        <dl className="mt-4 max-w-md rounded-2xl border border-line bg-white px-5">
          {info.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-line py-3.5 last:border-b-0">
              <dt className="text-mute">{label}</dt>
              <dd className="break-all text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[0.95rem] text-mute">Edit your name, photo or email on <Link href="/guest/profile" className="font-medium text-ink underline underline-offset-4">your profile</Link>.</p>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Password and sign out</h2>
        <div className="mt-4"><AccountActions email={user.email} /></div>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Delete account</h2>
        <p className="mt-2 max-w-xl text-mute">Send our team a request to delete your account and personal data.</p>
        <div className="mt-4"><DeletionRequest existing={deletion} /></div>
      </section>
    </div>
  );
}