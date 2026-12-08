// src/app/guest/support/page.js
import { Suspense } from "react";
import { Mail, MapPin } from "lucide-react";
import FaqList from "@/components/guest/FaqList";
import PageSkeleton from "@/components/guest/PageSkeleton";
import SupportForm from "@/components/guest/SupportForm";
import { requireRole } from "@/lib/auth/session";
import { SUPPORT_EMAIL, SUPPORT_LOCATION } from "@/lib/guest/contact";
import { bookingService } from "@/services/booking.service";

export const metadata = { title: "Help & support" };

export default function SupportPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { booking } = await searchParams;
  const user = await requireRole(["guest"], { next: "/guest/support", verified: false });
  const bookings = await bookingService.listForGuest(user.uid);
  const options = bookings.map((b) => ({ id: b.id, reference: b.reference, title: b.propertyTitle }));
  const initial = typeof booking === "string" && options.some((o) => o.id === booking) ? booking : "";

  return (
    <div className="space-y-12">
      <section className="max-w-xl rounded-2xl bg-sand p-6">
        <h2 className="font-semibold">Contact Apartae</h2>
        <p className="mt-1 text-[0.95rem] text-mute">For anything about a booking, quote its reference so we can help faster.</p>
        <p className="mt-4 flex items-center gap-2"><Mail className="size-4 text-mute" /> {SUPPORT_EMAIL}</p>
        <p className="mt-1 flex items-center gap-2"><MapPin className="size-4 text-mute" /> {SUPPORT_LOCATION}</p>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Frequently asked questions</h2>
        <div className="mt-4"><FaqList /></div>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Send a support request</h2>
        <p className="mb-6 mt-2 max-w-xl text-mute">Your request is saved to your account and reviewed by our team.</p>
        <SupportForm bookings={options} initialBookingId={initial} />
      </section>
    </div>
  );
}