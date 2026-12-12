// src/app/admin/users/[userId]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import UserDetailView from "@/components/admin/UserDetailView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { isDocId } from "@/lib/auth/api";
import { adminUserService } from "@/services/adminUser.service";

export const metadata = { title: "User" };

export default function AdminUserPage({ params }) {
  return <Suspense fallback={<PageSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }) {
  const { userId } = await params;
  const viewer = await requireAdmin(`/admin/users/${userId}`);
  if (!isDocId(userId)) notFound();
  const data = await adminUserService.get(userId);
  if (!data) notFound();
  return <UserDetailView data={data} viewer={viewer} />;
}