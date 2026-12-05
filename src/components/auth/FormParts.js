// src/components/auth/FormParts.js
"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { isFirebaseClientConfigured } from "@/lib/firebase/client";

export function Alert({ kind = "error", children }) {
  const isError = kind === "error";
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex gap-3 rounded-xl border px-4 py-3 text-[0.95rem] ${isError ? "border-red-200 bg-red-50 text-red-800" : "border-forest/25 bg-forest/5 text-forest"}`}
    >
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function SubmitButton({ busy, children, ...props }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-6 py-3.5 font-medium text-paper transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {busy && <LoaderCircle className="size-5 animate-spin" />}
      {children}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm text-mute" role="separator">
      <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function ConfigNotice() {
  if (isFirebaseClientConfigured) return null;
  return (
    <div className="mb-6">
      <Alert>Sign-in is not available yet because Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local and restart the server.</Alert>
    </div>
  );
}