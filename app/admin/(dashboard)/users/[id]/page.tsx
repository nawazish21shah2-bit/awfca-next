import { notFound } from "next/navigation";
import { getStaffSession } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { UserEditor } from "@/components/admin/UserEditor";
import type { Profile, Site, SiteMembership, RolePermission } from "@/lib/cms/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: PageProps) {
  const { id } = await params;

  const session = await getStaffSession();

  if (
    !session ||
    (!session.isSuperAdmin && !session.permissions?.includes("users.manage"))
  ) {
    return (
      <AdminAccessDenied
        title="Access Denied"
        message="You do not have permission to view or edit user accounts."
        returnHref="/admin/users"
        returnLabel="Back to Users"
      />
    );
  }

  const supabase = await createClient();

  // Fetch the target user's profile
  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!profileData) return notFound();

  const profile = profileData as Profile;

  // Check auth user status for suspension
  try {
    const adminClient = createServiceClient();
    const { data: authUser } = await adminClient.auth.admin.getUserById(id);
    if (authUser?.user?.banned_until) {
      profile.is_suspended = new Date(authUser.user.banned_until) > new Date();
    } else {
      profile.is_suspended = false;
    }
  } catch (err) {
    console.warn("Could not query auth user for suspension status:", err);
  }

  // Fetch memberships (with site info)
  const { data: membershipsData } = await supabase
    .from("site_memberships")
    .select("*, site:sites(*)")
    .eq("user_id", id);

  const memberships = (membershipsData as SiteMembership[]) ?? [];

  // Fetch permissions
  const { data: permissionsData } = await supabase
    .from("role_permissions")
    .select("*")
    .eq("user_id", id);

  const permissions = (permissionsData as RolePermission[]) ?? [];

  // Fetch all sites for the assignment picker
  const { data: sitesData } = await supabase
    .from("sites")
    .select("*")
    .order("code");

  const sites = (sitesData as Site[]) ?? [];

  const displayName = profile.full_name ?? profile.email;

  return (
    <>
      <AdminPageHeader
        title={displayName}
        eyebrow="Edit User"
        backHref="/admin/users"
        backLabel="Users"
      />
      <UserEditor
        user={{ profile, memberships, permissions }}
        sites={sites}
        currentUserId={session.user.id}
        isSuperAdmin={session.isSuperAdmin}
      />
    </>
  );
}
