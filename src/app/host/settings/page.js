// src/app/host/settings/page.js
import { Suspense } from "react";
import Link from "next/link";
import PageSkeleton from "@/components/guest/PageSkeleton";
import AccountActions from "@/components/guest/AccountActions";
import SupportForm from "@/components/guest/SupportForm";
import { requireHost } from "@/lib/host/access";
import { SUPPORT_EMAIL } from "@/lib/guest/contact";

export const metadata = { title: "Settings" };

export default function HostSettingsPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireHost("/host/settings");
  const info = [
    ["Name", user.fullName],
    ["Email", `${user.email} (${user.emailVerified ? "verified" : "not verified"})`],
    ["Account type", "Host"],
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
        <p className="mt-3 text-[0.95rem] text-mute">Edit your name, photo or email on <Link href="/host/profile" className="font-medium text-ink underline underline-offset-4">your profile</Link>.</p>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Password and sign out</h2>
        <div className="mt-4"><AccountActions email={user.email} /></div>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Contact Apartae support</h2>
        <p className="mb-6 mt-2 max-w-xl text-mute">Email {SUPPORT_EMAIL} or send a request below. Requests are saved to your account and reviewed by our team.</p>
        <SupportForm endpoint="/api/host/support" />
      </section>
    </div>
  );
}