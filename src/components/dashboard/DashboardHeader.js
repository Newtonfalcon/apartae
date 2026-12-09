// src/components/dashboard/DashboardHeader.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu } from "lucide-react";
import AccountMenu from "@/components/auth/AccountMenu";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardHeader({ config, onMenu }) {
  const pathname = usePathname();
  const { status } = useAuth();
  const [waiting, setWaiting] = useState(0);
  const { attention } = config;

  // The dot reflects real data fetched from the server. Nothing is stored or invented.
  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    fetch(attention.endpoint, { cache: "no-store", credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : { count: 0 }))
      .then(({ count }) => { if (!cancelled) setWaiting(count); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [status, pathname, attention.endpoint]);

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-line bg-paper/95 px-5 backdrop-blur-sm sm:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onMenu} aria-label="Open menu" className="-ml-2 grid size-11 place-items-center rounded-full hover:bg-sand lg:hidden">
          <Menu className="size-6" />
        </button>
        <h1 className="display truncate text-[1.4rem] sm:text-[1.7rem]">{config.titleFor(pathname)}</h1>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href={waiting > 0 ? attention.activeHref : attention.idleHref}
          aria-label={waiting > 0 ? attention.activeLabel(waiting) : attention.idleLabel}
          className="relative grid size-11 place-items-center rounded-full transition-colors hover:bg-sand"
        >
          <Bell className="size-5" />
          {waiting > 0 && <span className="absolute right-2.5 top-2.5 size-2.5 rounded-full bg-forest ring-2 ring-paper" />}
        </Link>
        {status === "authenticated" ? <AccountMenu /> : <span className="block h-11 w-16" aria-hidden="true" />}
      </div>
    </header>
  );
}
