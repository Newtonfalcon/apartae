// src/components/dashboard/DashboardSidebar.js
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardSidebar({ config, onNavigate }) {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const Secondary = config.secondary.icon;
  return (
    <div className="flex h-full flex-col">
      <nav aria-label={config.label} className="flex-1">
        <ul className="space-y-1">
          {config.nav.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-full px-4 py-2.5 text-[0.95rem] transition-colors ${active ? "bg-sand font-semibold text-ink" : "text-mute hover:bg-sand hover:text-ink"}`}
                >
                  <Icon className="size-5" /> {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-6 space-y-1 border-t border-line pt-4">
        <Link href={config.secondary.href} onClick={onNavigate} className="flex min-h-11 items-center gap-3 rounded-full px-4 py-2.5 text-[0.95rem] text-mute transition-colors hover:bg-sand hover:text-ink">
          <Secondary className="size-5" /> {config.secondary.label}
        </Link>
        <button type="button" onClick={() => { onNavigate?.(); signOut(); }} className="flex min-h-11 w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-[0.95rem] text-mute transition-colors hover:bg-sand hover:text-ink">
          <LogOut className="size-5" /> Log out
        </button>
      </div>
    </div>
  );
}
