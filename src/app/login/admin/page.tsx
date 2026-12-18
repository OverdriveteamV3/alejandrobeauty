import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DemoAdminLoginForm } from "@/components/admin/demo-admin-login-form";
import { requireAdmin } from "@/lib/permissions/require-admin";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function AdminLoginPage() {
  const access = await requireAdmin();
  if (access) redirect("/admin");

  return (
    <div className="container-site py-16">
      <DemoAdminLoginForm />
    </div>
  );
}