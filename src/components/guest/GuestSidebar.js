// src/components/guest/GuestSidebar.js
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Compass, Heart, House, LifeBuoy, LogOut, Settings, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const items = [
  { href: "/guest", label: "Overview", icon: House, exact: true },
  { href: "/guest/bookings", label: "My bookings", icon: CalendarDays },
  { href: "/guest/wishlist", label: "Wishlist", icon: Heart },
  { href: "/guest/profile", label: "Profile", icon: UserRound },
  { href: "/guest/settings", label: "Settings", icon: Settings },
  { href: "/guest/support", label: "Help & support", icon: LifeBuoy },
];

export default function GuestSidebar({ onNavigate }) {
  const pathname = usePathname();
  const { signOut } = useAuth();
  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Guest dashboard" className="flex-1">
        <ul className="space-y-1">
          {items.map(({ href, label, icon: Icon, exact }) => {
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
        <Link href="/search" onClick={onNavigate} className="flex min-h-11 items-center gap-3 rounded-full px-4 py-2.5 text-[0.95rem] text-mute transition-colors hover:bg-sand hover:text-ink">
          <Compass className="size-5" /> Find your next stay
        </Link>
        <button type="button" onClick={() => { onNavigate?.(); signOut(); }} className="flex min-h-11 w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-[0.95rem] text-mute transition-colors hover:bg-sand hover:text-ink">
          <LogOut className="size-5" /> Log out
        </button>
      </div>
    </div>
  );
}
