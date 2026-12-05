// src/components/auth/ProtectedRoute.js
"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

// UX convenience for client components only. It is NOT a security boundary:
// real enforcement is server-side (proxy.js + requireRole() in each protected page and API route).
export default function ProtectedRoute({ roles, fallback = null, children }) {
  const { status, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, router, pathname]);

  if (status !== "authenticated") return fallback;
  if (roles && !roles.includes(user.role)) {
    return <p className="text-mute">Your account does not have access to this page.</p>;
  }
  return children;
}