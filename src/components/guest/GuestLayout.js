// src/components/guest/GuestLayout.js
"use client";

import { CalendarDays, Compass, Heart, House, LifeBuoy, Settings, UserRound } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const TITLES = {
  "/guest": "Overview",
  "/guest/bookings": "My bookings",
  "/guest/wishlist": "Wishlist",
  "/guest/profile": "Profile",
  "/guest/settings": "Settings",
  "/guest/support": "Help & support",
};

const config = {
  label: "Guest dashboard",
  nav: [
    { href: "/guest", label: "Overview", icon: House, exact: true },
    { href: "/guest/bookings", label: "My bookings", icon: CalendarDays },
    { href: "/guest/wishlist", label: "Wishlist", icon: Heart },
    { href: "/guest/profile", label: "Profile", icon: UserRound },
    { href: "/guest/settings", label: "Settings", icon: Settings },
    { href: "/guest/support", label: "Help & support", icon: LifeBuoy },
  ],
  secondary: { href: "/search", label: "Find your next stay", icon: Compass },
  titleFor: (pathname) => (pathname.startsWith("/guest/bookings/") ? "Booking details" : TITLES[pathname] ?? "Dashboard"),
  attention: {
    endpoint: "/api/guest/attention",
    activeHref: "/guest/bookings?status=awaiting_payment",
    idleHref: "/guest/bookings",
    activeLabel: (n) => `${n} ${n === 1 ? "booking is" : "bookings are"} awaiting payment`,
    idleLabel: "No bookings need attention",
  },
};

export default function GuestLayout({ children }) {
  return <DashboardLayout config={config}>{children}</DashboardLayout>;
}