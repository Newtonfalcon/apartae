// src/app/guest/layout.js
import GuestLayout from "@/components/guest/GuestLayout";

export const metadata = { title: { default: "Dashboard", template: "%s | Apartae" } };

// Static shell. Every page below verifies the session and the guest role on the server.
export default function GuestRootLayout({ children }) {
  return <GuestLayout>{children}</GuestLayout>;
}