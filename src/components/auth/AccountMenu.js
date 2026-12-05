// src/components/auth/AccountMenu.js
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { dashboardLinks } from "@/lib/auth/roles";

export default function AccountMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const initial = (user.fullName || user.email).trim().charAt(0).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-line py-1.5 pl-1.5 pr-3 transition-colors hover:bg-sand"
      >
        <span className="grid size-8 place-items-center rounded-full bg-ink text-sm font-semibold text-paper">{initial}</span>
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
        <span className="sr-only">Account menu</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_12px_32px_-12px_rgba(36,36,36,0.25)]">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate font-semibold">{user.fullName}</p>
            <p className="truncate text-sm text-mute">{user.email}</p>
          </div>
          <div className="py-1">
            {!user.emailVerified && <Link role="menuitem" href="/verify-email" onClick={() => setOpen(false)} className="block px-4 py-2.5 text-[0.95rem] font-medium text-forest hover:bg-sand">Verify your email</Link>}
            {dashboardLinks(user.role).map((l) => (
              <Link key={l.href} role="menuitem" href={l.href} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-[0.95rem] hover:bg-sand">{l.label}</Link>
            ))}
          </div>
          <button type="button" role="menuitem" onClick={signOut} className="flex w-full items-center gap-2 border-t border-line px-4 py-3 text-left text-[0.95rem] hover:bg-sand">
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}
