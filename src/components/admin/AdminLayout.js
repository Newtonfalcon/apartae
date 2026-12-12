// src/components/admin/AdminLayout.js
"use client";

import { Building2, CalendarDays, CreditCard, ExternalLink, House, LifeBuoy, Settings, Sparkles, Star, UserCheck, Users } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const TITLES = {
  "/admin": "Overview",
  "/admin/properties": "Properties",
  "/admin/host-applications": "Host applications",
  "/admin/users": "Users",
  "/admin/bookings": "Bookings",
  "/admin/payments": "Payments",
  "/admin/reviews": "Reviews",
  "/admin/featured": "Featured listings",
  "/admin/support": "Support",
  "/admin/settings": "Settings",
};

function titleFor(pathname) {
  if (TITLES[pathname]) return TITLES[pathname];
  const detail = { properties: "Property", "host-applications": "Application", users: "User", bookings: "Booking" };
  return detail[pathname.split("/")[2]] ?? "Admin";
}

const config = {
  label: "Admin dashboard",
  nav: [
    { href: "/admin", label: "Overview", icon: House, exact: true },
    { href: "/admin/properties", label: "Properties", icon: Building2 },
    { href: "/admin/host-applications", label: "Host applications", icon: UserCheck },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
    { href: "/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/admin/reviews", label: "Reviews", icon: Star },
    { href: "/admin/featured", label: "Featured listings", icon: Sparkles },
    { href: "/admin/support", label: "Support", icon: LifeBuoy },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ],
  secondary: { href: "/", label: "View public site", icon: ExternalLink },
  titleFor,
  attention: {
    endpoint: "/api/admin/attention",
    activeHref: "/admin",
    idleHref: "/admin",
    activeLabel: (n) => `${n} ${n === 1 ? "item needs" : "items need"} attention`,
    idleLabel: "Nothing needs attention",
  },
};

export default function AdminLayout({ children }) {
  return <DashboardLayout config={config}>{children}</DashboardLayout>;
}
