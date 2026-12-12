// src/components/admin/ReviewsList.js
import Link from "next/link";
import AdminActions from "./AdminActions";
import Badge from "./Badge";
import EmptyState from "@/components/guest/EmptyState";
import { REVIEW_STATUS } from "@/lib/admin/constants";
import { formatDay } from "@/lib/bookings/format";

export default function ReviewsList({ reviews, filtered }) {
  if (reviews.length === 0) {
    return <EmptyState title={filtered ? "No reviews match" : "No reviews yet"} text={filtered ? "No reviews have this status." : "Guest reviews will appear here once the review feature is live. You will be able to hide and restore them, with a recorded reason."} href="/admin/properties" cta={null} />;
  }
  return (
    <ul className="space-y-4">
      {reviews.map((r) => (
        <li key={r.id} className="rounded-2xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold">{r.rating} out of 5</p>
              <p className="text-[0.95rem] text-mute">
                {r.propertyId ? <Link href={`/admin/properties/${r.propertyId}`} className="underline underline-offset-4">{r.propertyTitle}</Link> : r.propertyTitle}. {r.guestUid ? <Link href={`/admin/users/${r.guestUid}`} className="underline underline-offset-4">{r.guestName}</Link> : r.guestName}. {formatDay(r.createdAt)}
              </p>
            </div>
            <Badge meta={REVIEW_STATUS[r.status]} />
          </div>
          <p className="mt-3 whitespace-pre-line">{r.comment}</p>
          {r.moderation && <p className="mt-3 text-sm text-mute">Moderated by {r.moderation.by} on {formatDay(r.moderation.at)}: {r.moderation.reason}</p>}
          <div className="mt-4">
            <AdminActions endpoint={`/api/admin/reviews/${r.id}`} actions={r.status === "visible" ? [{ key: "hide", label: "Hide review", body: { action: "hide" }, variant: "danger", reason: true, help: "The review is hidden from the public. The guest's text is never changed." }] : [{ key: "restore", label: "Restore review", body: { action: "restore" }, variant: "primary", reason: true }]} />
          </div>
        </li>
      ))}
    </ul>
  );
}
