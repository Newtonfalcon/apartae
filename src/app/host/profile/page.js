// src/app/host/profile/page.js
import { Suspense } from "react";
import { Mail } from "lucide-react";
import PageSkeleton from "@/components/guest/PageSkeleton";
import ProfileForm from "@/components/guest/ProfileForm";
import ProfilePhotoForm from "@/components/guest/ProfilePhotoForm";
import ChangeEmailForm from "@/components/guest/ChangeEmailForm";
import ApplicationStatus from "@/components/host/ApplicationStatus";
import { requireHost } from "@/lib/host/access";
import { SUPPORT_EMAIL } from "@/lib/guest/contact";
import { hostApplicationService } from "@/services/hostApplication.service";

export const metadata = { title: "Profile" };

export default function HostProfilePage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireHost("/host/profile");
  const application = await hostApplicationService.getForUser(user.uid);
  return (
    <div className="space-y-12">
      <section>
        <h2 className="heading text-[1.35rem]">Photo</h2>
        <div className="mt-4"><ProfilePhotoForm user={user} endpoint="/api/host/profile/photo" /></div>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Personal details</h2>
        <div className="mt-4 space-y-6">
          <ProfileForm initialName={user.fullName} email={user.email} emailVerified={user.emailVerified} endpoint="/api/host/profile" />
          <ChangeEmailForm currentEmail={user.email} />
        </div>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Hosting account</h2>
        <p className="mt-2 max-w-xl text-mute">Your account type and privileges are managed by Apartae and cannot be changed from your profile.</p>
        <div className="mt-4">{application ? <ApplicationStatus application={application} /> : <p className="text-mute">Host account since approval. No application record was found.</p>}</div>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Contact Apartae</h2>
        <p className="mt-3 flex items-center gap-2"><Mail className="size-4 text-mute" /> {SUPPORT_EMAIL}</p>
      </section>
    </div>
  );
}