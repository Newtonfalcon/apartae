// src/app/guest/profile/page.js
import { Suspense } from "react";
import ChangeEmailForm from "@/components/guest/ChangeEmailForm";
import PageSkeleton from "@/components/guest/PageSkeleton";
import ProfileForm from "@/components/guest/ProfileForm";
import ProfilePhotoForm from "@/components/guest/ProfilePhotoForm";
import { requireRole } from "@/lib/auth/session";
import { formatStamp } from "@/lib/bookings/format";
import { guestService } from "@/services/guest.service";

export const metadata = { title: "Profile" };

export default function ProfilePage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireRole(["guest"], { next: "/guest/profile", verified: false });
  const { createdAt } = await guestService.getProfile(user.uid);
  return (
    <div className="space-y-12">
      <section>
        <h2 className="heading text-[1.35rem]">Photo</h2>
        <div className="mt-4"><ProfilePhotoForm user={user} /></div>
      </section>
      <section>
        <h2 className="heading text-[1.35rem]">Personal details</h2>
        <div className="mt-4 space-y-6">
          <ProfileForm initialName={user.fullName} email={user.email} emailVerified={user.emailVerified} />
          <ChangeEmailForm currentEmail={user.email} />
          {createdAt && <p className="text-[0.95rem] text-mute">Member since {formatStamp(createdAt).split(",").slice(0, 2).join(",")}</p>}
        </div>
      </section>
    </div>
  );
}