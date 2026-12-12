// src/app/admin/settings/page.js
import { Suspense } from "react";
import SettingsForm from "@/components/admin/SettingsForm";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { adminSettingsService } from "@/services/adminSettings.service";

export const metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireAdmin("/admin/settings");
  return <SettingsForm initial={await adminSettingsService.get()} />;
}