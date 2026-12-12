// src/app/admin/layout.js
import AdminLayout from "@/components/admin/AdminLayout";

export const metadata = { title: { default: "Admin", template: "%s | Apartae admin" }, robots: { index: false, follow: false } };

// Static shell. Every page below verifies the session and the admin role on the server, on every request.
export default function AdminRootLayout({ children }) {
  return <AdminLayout>{children}</AdminLayout>;
}