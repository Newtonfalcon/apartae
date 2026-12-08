// src/app/guest/error.js
"use client";

import EmptyState from "@/components/guest/EmptyState";

export default function GuestError({ reset }) {
  return (
    <div className="space-y-4">
      <EmptyState title="Something went wrong" text="We could not load this page. Please try again in a moment." cta={null} />
      <button type="button" onClick={reset} className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">Try again</button>
    </div>
  );
}
