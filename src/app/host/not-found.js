// src/app/host/not-found.js
import EmptyState from "@/components/guest/EmptyState";

export default function HostNotFound() {
  return <EmptyState title="Not found" text="This item does not exist or does not belong to your host account." href="/host/properties" cta="Back to my properties" />;
}