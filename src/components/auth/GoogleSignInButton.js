// src/components/auth/GoogleSignInButton.js
"use client";

import { LoaderCircle } from "lucide-react";

export default function GoogleSignInButton({ onClick, busy, disabled, children = "Continue with Google" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-white px-6 py-3.5 font-medium transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? (
        <LoaderCircle className="size-5 animate-spin" />
      ) : (
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.5v5.4h7.1c4.2-3.8 6.6-9.5 6.6-15.9z" />
          <path fill="#34A853" d="M24 46c6 0 11-2 14.5-5.4l-7.1-5.4c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.6-3.9-12.3-9.1H4.4v5.6C8 41.1 15.5 46 24 46z" />
          <path fill="#FBBC05" d="M11.7 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.6H4.4C2.9 17.2 2 20.5 2 24s.9 6.8 2.4 9.8l7.3-5.6z" />
          <path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C35 4.2 30 2 24 2 15.5 2 8 6.9 4.4 14.2l7.3 5.6c1.7-5.2 6.6-9.1 12.3-9.1z" />
        </svg>
      )}
      {children}
    </button>
  );
}