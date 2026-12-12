// src/app/admin/not-found.js
import EmptyState from "@/components/guest/EmptyState";

export default function AdminNotFound() {
  return <EmptyState title="Not found" text="That record does not exist." href="/admin" cta="Back to overview" />;
}