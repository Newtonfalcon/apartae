// src/app/admin/users/page.js
import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import AdminTable, { Td } from "@/components/admin/AdminTable";
import Badge from "@/components/admin/Badge";
import FilterChips from "@/components/admin/FilterChips";
import EmptyState from "@/components/guest/EmptyState";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { ROLE_LABEL, USER_STATUS } from "@/lib/admin/constants";
import { formatDay } from "@/lib/bookings/format";
import { adminUserService } from "@/services/adminUser.service";

export const metadata = { title: "Users" };

export default function AdminUsersPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { role, status, q } = await searchParams;
  await requireAdmin("/admin/users");
  const r = ["guest", "host", "admin"].includes(role) ? role : undefined;
  const s = ["active", "suspended"].includes(status) ? status : undefined;
  const term = typeof q === "string" ? q : "";
  const users = await adminUserService.list({ role: r, status: s, q: term });
  return (
    <div className="space-y-6">
      <form action="/admin/users" className="flex max-w-md gap-2" role="search">
        <label htmlFor="q" className="sr-only">Search by email</label>
        <input id="q" name="q" defaultValue={term} placeholder="Search by email address" className="min-w-0 flex-1 rounded-xl border border-line bg-white px-4 py-3 outline-none transition-colors focus:border-ink" />
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 font-medium text-paper transition-colors hover:bg-black"><Search className="size-4" /> Search</button>
      </form>
      {term ? (
        <p className="text-[0.95rem] text-mute">Results for &ldquo;{term}&rdquo;. <Link href="/admin/users" className="font-medium text-ink underline underline-offset-4">Clear search</Link></p>
      ) : (
        <div className="space-y-3">
          <FilterChips basePath="/admin/users" param="role" active={r} extra={{ status: s }} label="Filter users by role" options={[["guest", "Guests"], ["host", "Hosts"], ["admin", "Admins"]].map(([key, label]) => ({ key, label }))} />
          <FilterChips basePath="/admin/users" param="status" active={s} extra={{ role: r }} label="Filter users by status" options={[{ key: "active", label: "Active" }, { key: "suspended", label: "Suspended" }]} />
        </div>
      )}
      {users.length === 0 ? (
        <EmptyState title="No users found" text="No accounts match these filters." cta={null} />
      ) : (
        <AdminTable headers={["Name", "Role", "Status", "Registered"]}>
          {users.map((u) => (
            <tr key={u.uid}>
              <Td><Link href={`/admin/users/${u.uid}`} className="font-semibold underline-offset-4 hover:underline">{u.fullName}</Link><span className="block text-sm text-mute">{u.email}</span></Td>
              <Td>{ROLE_LABEL[u.role]}</Td>
              <Td><Badge meta={USER_STATUS[u.accountStatus]} /></Td>
              <Td className="whitespace-nowrap text-mute">{formatDay(u.createdAt)}</Td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}