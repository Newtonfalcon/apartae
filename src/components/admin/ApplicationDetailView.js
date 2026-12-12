// src/components/admin/ApplicationDetailView.js
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AdminActions from "./AdminActions";
import AuditHistory from "./AuditHistory";
import Badge from "./Badge";
import DefList from "./DefList";
import NoteForm from "./NoteForm";
import { APPLICATION_STATUS, PROPERTY_TYPE_LABEL } from "@/lib/host/constants";
import { formatDay, formatStamp } from "@/lib/bookings/format";

const EXPERIENCE = { none: "New to hosting", under_1: "Less than 1 year", one_to_3: "1 to 3 years", over_3: "More than 3 years" };
const CONTACT = { phone: "Phone call", whatsapp: "WhatsApp", email: "Email" };

export default function ApplicationDetailView({ application: a, account, audit }) {
  const open = a.status === "pending" || a.status === "under_review";
  const actions = [];
  if (a.status === "pending") actions.push({ key: "review", label: "Mark as under review", body: { decision: "under_review" }, variant: "secondary" });
  if (open) {
    actions.push({ key: "approve", label: "Approve", body: { decision: "approved" }, variant: "primary", reason: false, reasonField: "note", help: "This grants the applicant host privileges. Their properties still need separate approval before they go live." });
    actions.push({ key: "reject", label: "Reject", body: { decision: "rejected" }, variant: "danger", reason: true, reasonField: "note", help: "The reason is shown to the applicant." });
  }
  return (
    <div className="space-y-12">
      <div>
        <Link href="/admin/host-applications" className="inline-flex items-center gap-2 text-[0.95rem] text-mute transition-colors hover:text-ink"><ArrowLeft className="size-4" /> All applications</Link>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <h2 className="display text-[clamp(1.7rem,3vw,2.3rem)]">{a.fullName}</h2>
          <Badge meta={APPLICATION_STATUS[a.status]} />
        </div>
        <p className="mt-2 text-mute">Submitted {formatStamp(a.submittedAt)}{a.attempts > 1 ? `. Attempt ${a.attempts}` : ""}</p>
      </div>

      {actions.length > 0 ? <AdminActions endpoint={`/api/admin/host-applications/${a.id}`} method="PATCH" actions={actions} /> : <p className="max-w-xl rounded-2xl bg-sand p-5">This application was {a.status === "approved" ? "approved" : "rejected"} on {formatDay(a.reviewedAt)}. Decisions are final.</p>}

      <section>
        <h3 className="heading text-[1.35rem]">Applicant</h3>
        <div className="mt-4 rounded-2xl border border-line bg-white p-5">
          <DefList items={[["Name", a.fullName], ["Email", a.email], ["Phone", a.phoneNumber], ["Residential address", a.residentialAddress], ["Preferred contact", CONTACT[a.preferredContactMethod]], ["Account", account ? <Link key="u" href={`/admin/users/${account.uid}`} className="underline underline-offset-4">{account.role} ({account.accountStatus})</Link> : "Account not found"]]} />
        </div>
      </section>

      <section>
        <h3 className="heading text-[1.35rem]">Hosting and property</h3>
        <div className="mt-4 rounded-2xl border border-line bg-white p-5">
          <DefList items={[["Applicant type", a.applicantType === "owner" ? "Property owner" : "Authorised manager"], ["Hosting experience", EXPERIENCE[a.hostingExperience]], ["Properties available", a.propertyCount], ["Property location", a.propertyLocation], ["Property type", PROPERTY_TYPE_LABEL[a.propertyType]], ["Bedrooms", a.bedrooms]]} />
          <p className="mt-5 whitespace-pre-line text-mute">{a.propertyDescription}</p>
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="heading text-[1.35rem]">Review history</h3>
          {a.reviewHistory.length === 0 ? <p className="mt-3 text-mute">No decisions yet.</p> : (
            <ol className="mt-4 ml-2 border-l border-line">
              {a.reviewHistory.map((h, i) => (
                <li key={i} className="relative pb-5 pl-6 last:pb-0">
                  <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-ink" />
                  <p className="font-medium">{APPLICATION_STATUS[h.action]?.label ?? h.action}</p>
                  <p className="text-sm text-mute">{h.byName}. {formatStamp(h.at)}</p>
                  {h.note && <p className="mt-1 text-[0.95rem]">{h.note}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div>
          <h3 className="heading text-[1.35rem]">Internal notes</h3>
          {a.internalNotes.length > 0 && (
            <ul className="mt-4 space-y-3">{a.internalNotes.map((n, i) => <li key={i} className="rounded-2xl bg-sand p-4"><p>{n.text}</p><p className="mt-1 text-sm text-mute">{n.byName}. {formatStamp(n.at)}</p></li>)}</ul>
          )}
          <div className="mt-4"><NoteForm endpoint={`/api/admin/host-applications/${a.id}/notes`} /></div>
        </div>
      </section>

      <AuditHistory entries={audit} />
    </div>
  );
}
