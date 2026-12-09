// src/app/host/layout.js
import HostLayout from "@/components/host/HostLayout";

export const metadata = { title: { default: "Host dashboard", template: "%s | Apartae" } };

// Static shell. Every page below verifies the session and the host role on the server.
export default function HostRootLayout({ children }) {
  return <HostLayout>{children}</HostLayout>;
}