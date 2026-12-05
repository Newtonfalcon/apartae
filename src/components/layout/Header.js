// src/components/layout/Header.js
"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";
import AccountMenu from "@/components/auth/AccountMenu";
import { useAuth } from "@/hooks/useAuth";
import { dashboardLinks } from "@/lib/auth/roles";

const links = [
  { href: "/search", label: "Explore stays" },
  { href: "/become-a-host", label: "Become a host" },
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Help" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { status, user, signOut } = useAuth();
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Main">
        <Logo />

        <ul className="hidden items-center gap-8 text-[0.95rem] md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="text-mute transition-colors hover:text-ink">{l.label}</Link>
            </li>
          ))}
        </ul>

        <div className="hidden min-h-10 items-center gap-2 md:flex">
          {status === "authenticated" ? (
            <AccountMenu />
          ) : status === "unauthenticated" ? (
            <>
              <Link href="/login" className="rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors hover:bg-sand">Log in</Link>
              <Link href="/register" className="rounded-full bg-ink px-5 py-2.5 text-[0.95rem] font-medium text-paper transition-colors hover:bg-black">Sign up</Link>
            </>
          ) : (
            <span className="block h-10 w-[150px]" aria-hidden="true" />
          )}
        </div>

        <button
          type="button"
          className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-sand md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-paper px-5 pb-6 pt-2 md:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link href={l.href} onClick={close} className="block py-4 text-lg font-medium">{l.label}</Link>
              </li>
            ))}
          </ul>
          {status === "authenticated" ? (
            <div className="mt-5">
              <p className="font-semibold">{user.fullName}</p>
              <p className="text-sm text-mute">{user.email}</p>
              <div className="mt-3 grid gap-2">
                {!user.emailVerified && <Link href="/verify-email" onClick={close} className="rounded-full border border-line py-3 text-center font-medium text-forest">Verify your email</Link>}
                {dashboardLinks(user.role).map((l) => (
                  <Link key={l.href} href={l.href} onClick={close} className="rounded-full border border-line py-3 text-center font-medium">{l.label}</Link>
                ))}
                <button type="button" onClick={() => { close(); signOut(); }} className="rounded-full bg-ink py-3 text-center font-medium text-paper">Log out</button>
              </div>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link href="/login" onClick={close} className="rounded-full border border-line py-3 text-center font-medium">Log in</Link>
              <Link href="/register" onClick={close} className="rounded-full bg-ink py-3 text-center font-medium text-paper">Sign up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}