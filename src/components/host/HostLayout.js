// src/components/host/HostLayout.js
"use client";

import { Building2, CalendarDays, CalendarRange, ExternalLink, House, Settings, UserRound, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const TITLES = {
  "/host": "Overview",
  "/host/properties": "My properties",
  "/host/properties/new": "Add property",
  "/host/bookings": "Booking requests",
  "/host/calendar": "Calendar",
  "/host/earnings": "Earnings",
  "/host/profile": "Profile",
  "/host/settings": "Settings",
};

function titleFor(pathname) {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.startsWith("/host/properties/")) return "Edit property";
  if (pathname.startsWith("/host/bookings/")) return "Booking details";
  return "Dashboard";
}

const config = {
  label: "Host dashboard",
  nav: [
    { href: "/host", label: "Overview", icon: House, exact: true },
    { href: "/host/properties", label: "My properties", icon: Building2 },
    { href: "/host/bookings", label: "Booking requests", icon: CalendarDays },
    { href: "/host/calendar", label: "Calendar", icon: CalendarRange },
    { href: "/host/earnings", label: "Earnings", icon: Wallet },
    { href: "/host/profile", label: "Profile", icon: UserRound },
    { href: "/host/settings", label: "Settings", icon: Settings },
  ],
  secondary: { href: "/", label: "View public site", icon: ExternalLink },
  titleFor,
  attention: {
    endpoint: "/api/host/attention",
    activeHref: "/host/bookings?status=pending",
    idleHref: "/host/bookings",
    activeLabel: (n) => `${n} new booking ${n === 1 ? "request" : "requests"}`,
    idleLabel: "No new booking requests",
  },
};

export default function HostLayout({ children }) {
  return <DashboardLayout config={config}>{children}</DashboardLayout>;
}
