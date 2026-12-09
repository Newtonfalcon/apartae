// src/components/host/ApplicationStatus.js
import Link from "next/link";
import { TONES } from "@/components/guest/BookingStatusBadge";
import { APPLICATION_STATUS } from "@/lib/host/constants";
import { formatDay } from "@/lib/bookings/format";

export default function ApplicationStatus({ application }) {
  const meta = APPLICATION_STATUS[application.status];
  return (
    <div className="max-w-xl rounded-2xl border border-line bg-white p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${TONES[meta.tone]}`}>{meta.label}</span>
        <p className="text-sm text-mute">Submitted {formatDay(application.submittedAt)}</p>
      </div>
      <p className="mt-4">{meta.text}</p>
      {application.status === "rejected" && application.reviewNote && <p className="mt-2 text-[0.95rem] text-mute">Reviewer note: {application.reviewNote}</p>}
      {application.status === "approved" && <Link href="/host" className="mt-5 inline-block rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">Go to host dashboard</Link>}
      <dl className="mt-5 grid gap-3 border-t border-line pt-5 text-[0.95rem] sm:grid-cols-2">
        <div><dt className="text-mute">Property</dt><dd className="font-medium">{application.propertyLocation}</dd></div>
        <div><dt className="text-mute">Contact</dt><dd className="font-medium">{application.phoneNumber}</dd></div>
      </dl>
    </div>
  );
}
