// src/contexts/AuthContext.js
"use client";

import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOutEverywhere } from "@/lib/auth/auth.service";

export const AuthContext = createContext(null);

async function fetchSession() {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" });
    const { user, configured } = await res.json();
    return { status: user ? "authenticated" : "unauthenticated", user: user ?? null, configured: configured !== false };
  } catch {
    return { status: "unauthenticated", user: null, configured: true };
  }
}

// Mirrors the server session for display purposes only. Access control is enforced server-side.
export function AuthProvider({ children }) {
  const router = useRouter();
  const [state, setState] = useState({ status: "loading", user: null, configured: true });

  useEffect(() => {
    let cancelled = false;
    fetchSession().then((next) => { if (!cancelled) setState(next); });
    return () => { cancelled = true; };
  }, []);

  const refresh = useCallback(async () => {
    const next = await fetchSession();
    setState(next);
    return next.user;
  }, []);

  const signOut = useCallback(async () => {
    await signOutEverywhere();
    setState((s) => ({ ...s, status: "unauthenticated", user: null }));
    router.push("/");
    router.refresh();
  }, [router]);

  const value = useMemo(
    () => ({ ...state, refresh, signOut, setUser: (user) => setState((s) => ({ ...s, status: "authenticated", user })) }),
    [state, refresh, signOut]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}