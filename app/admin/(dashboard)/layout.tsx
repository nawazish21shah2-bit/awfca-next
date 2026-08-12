import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/cms/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { SiteSelector } from "@/components/admin/SiteSelector";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { Toaster } from "react-hot-toast";
import "@/app/styles/admin.css";
import "@/app/styles/rich-text-editor.css";
import "@/app/styles/admin/alert.css";

export const metadata = {
  title: "Content Portal — AWFCA",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getStaffSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <>
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        containerStyle={{}}
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#1b2436',
            fontSize: '14px',
            fontWeight: '500',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(27, 36, 54, 0.15)',
            padding: '14px 18px',
          },
          success: {
            iconTheme: {
              primary: '#16a34a',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#dc2626',
              secondary: '#fff',
            },
          },
        }}
      />
      <AdminShell
        isSuperAdmin={session.isSuperAdmin}
        userLabel={session.profile.full_name ?? session.user.email ?? "Staff"}
        roleLabel={session.isSuperAdmin ? "Super admin" : "Site editor"}
        topbar={
          <>
            <Suspense fallback={<div className="admin-topbar__loading">Loading sites…</div>}>
              <SiteSelector sites={session.sites} />
            </Suspense>
            <SignOutButton />
          </>
        }
      >
        {children}
      </AdminShell>
    </>
  );
}
