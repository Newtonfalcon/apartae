// src/app/admin/page.js
import { Suspense } from "react";
import AdminOverviewView from "@/components/admin/AdminOverviewView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { adminService } from "@/services/admin.service";

export const metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireAdmin("/admin");
  return <AdminOverviewView data={await adminService.overview()} />;
}