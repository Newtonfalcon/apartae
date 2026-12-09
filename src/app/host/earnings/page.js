// src/app/host/earnings/page.js
import { Suspense } from "react";
import PageSkeleton from "@/components/guest/PageSkeleton";
import EarningsView from "@/components/host/EarningsView";
import { requireHost } from "@/lib/host/access";
import { earningsService, summarize } from "@/services/earnings.service";

export const metadata = { title: "Earnings" };

export default function EarningsPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireHost("/host/earnings");
  const payments = await earningsService.listForHost(user.uid); // read-only: hosts cannot write payment records
  return <EarningsView payments={payments} summary={summarize(payments)} />;
}