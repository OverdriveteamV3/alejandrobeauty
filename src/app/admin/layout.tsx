import { redirect } from "next/navigation"; import { requireAdmin } from "@/lib/permissions/require-admin"; import { AdminNav } from "@/components/admin/admin-nav";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await requireAdmin();
  if (!access) redirect("/login/admin");
  return (
    <div className="admin-shell min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-[220px_1fr]">
        <AdminNav />
        <div className="admin-shell__main p-4 pb-8 md:p-8">{children}</div>
      </div>
    </div>
  );
}
