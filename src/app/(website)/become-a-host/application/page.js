// src/app/(website)/become-a-host/application/page.js
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import ApplicationForm from "@/components/host/ApplicationForm";
import ApplicationStatus from "@/components/host/ApplicationStatus";
import { getSessionUser } from "@/lib/auth/session";
import { hostApplicationService } from "@/services/hostApplication.service";

export const metadata = { title: "Host application" };

const primary = "inline-block rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black";

function Shell({ title, text, children }) {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
      <h1 className="display max-w-3xl text-[clamp(2rem,4vw,3rem)]">{title}</h1>
      {text && <p className="mt-4 max-w-xl text-mute">{text}</p>}
      <div className="mt-10">{children}</div>
    </main>
  );
}

export default function ApplicationPage() {
  return (
    <Suspense fallback={<Shell title="Host application"><div className="h-40 max-w-xl animate-pulse rounded-2xl bg-sand" aria-busy="true" /></Shell>}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <Shell title="Apply to host" text="Log in or create a free account first. Your application is linked to your account.">
        <div className="flex flex-wrap gap-3">
          <Link href="/login?next=/become-a-host/application" className={primary}>Log in</Link>
          <Link href="/register?next=/become-a-host/application" className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand">Create an account</Link>
        </div>
      </Shell>
    );
  }
  if (user.role === "host") redirect("/host");
  if (user.role !== "guest") {
    return <Shell title="Host applications" text="Only guest accounts can apply to host." />;
  }
  if (!user.emailVerified) {
    return (
      <Shell title="Verify your email first" text="We need a verified email address before we can review a host application.">
        <Link href="/verify-email" className={primary}>Verify your email</Link>
      </Shell>
    );
  }

  const application = await hostApplicationService.getForUser(user.uid);
  if (application && application.status !== "rejected") {
    return <Shell title="Your host application"><ApplicationStatus application={application} /></Shell>;
  }
  return (
    <Shell title={application ? "Update and apply again" : "Apply to host"} text="Tell us a little about you and your property. We review every application before opening a host dashboard.">
      {application && <div className="mb-10"><ApplicationStatus application={application} /></div>}
      <ApplicationForm user={user} previous={application} />
    </Shell>
  );
}