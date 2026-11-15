import { getStaffSession } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { UserEditor } from "@/components/admin/UserEditor";
import type { Site } from "@/lib/cms/types";

export default async function NewUserPage() {
  const session = await getStaffSession();

  if (
    !session ||
    (!session.isSuperAdmin && !session.permissions?.includes("users.manage"))
  ) {
    return (
      <AdminAccessDenied
        title="Access Denied"
        message="You do not have permission to create user accounts."
        returnHref="/admin/users"
        returnLabel="Back to Users"
      />
    );
  }

  const supabase = await createClient();
  const { data: sitesData } = await supabase
    .from("sites")
    .select("*")
    .order("code");

  const sites = (sitesData as Site[]) ?? [];

  return (
    <>
      <AdminPageHeader
        title="Create Account"
        eyebrow="Users"
        backHref="/admin/users"
        backLabel="Users"
      />
      <UserEditor
        sites={sites}
        currentUserId={session.user.id}
        isSuperAdmin={session.isSuperAdmin}
      />
    </>
  );
}
