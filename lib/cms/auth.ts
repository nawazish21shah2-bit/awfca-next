import { createClient } from "@/lib/supabase/server";
import type { Profile, Site, SiteMembership, StaffSession, Permission } from "@/lib/cms/types";
import { ALL_PERMISSIONS, ROLE_PRESETS } from "@/lib/cms/permissions";

export { assertSiteAccess, canManageSite } from "@/lib/cms/access";

export async function getStaffSession(): Promise<StaffSession | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) return null;

  // Block suspended / banned users immediately
  if ((user as { banned_until?: string | null }).banned_until) {
    const bannedUntil = new Date((user as { banned_until?: string | null }).banned_until as string);
    if (bannedUntil > new Date()) {
      return null;
    }
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) return null;
  if ((profile as Profile).is_suspended) return null;

  const { data: memberships } = await supabase
    .from("site_memberships")
    .select("*, site:sites(*)")
    .eq("user_id", user.id);

  let sites: Site[] = [];

  if (profile.is_super_admin) {
    const { data: allSites } = await supabase
      .from("sites")
      .select("*")
      .order("code");
    sites = (allSites as Site[]) ?? [];
  } else {
    sites = ((memberships as SiteMembership[]) ?? [])
      .map((m) => m.site)
      .filter((s): s is Site => Boolean(s));
  }

  // Load role_permissions for this user (including site_id for site-scoped checks)
  let permissions: Permission[] = [];
  let rolePermissions: Array<{ site_id: string | null; permission: Permission }> = [];

  const rawMemberships = (memberships as SiteMembership[]) ?? [];
  const normalizedMemberships: SiteMembership[] = rawMemberships.map((m) => ({
    ...m,
    is_site_admin: m.role === "super_admin" || Boolean(m.is_site_admin),
  }));

  if (profile.is_super_admin) {
    permissions = ALL_PERMISSIONS;
    rolePermissions = ALL_PERMISSIONS.map((perm) => ({ site_id: null, permission: perm }));
  } else {
    let rolePerms: Array<{ permission: Permission; site_id: string | null }> | null = null;
    try {
      const { data, error } = await supabase
        .from("role_permissions")
        .select("permission, site_id")
        .eq("user_id", user.id);
      if (!error && data) {
        rolePerms = data as Array<{ permission: Permission; site_id: string | null }>;
      }
    } catch {
      // Table role_permissions might not exist in database yet
    }

    if (rolePerms && rolePerms.length > 0) {
      rolePermissions = rolePerms;
      const permSet = new Set<Permission>(rolePermissions.map((r) => r.permission));
      permissions = Array.from(permSet);
    } else {
      // Fallback from site_memberships roles when role_permissions is unseeded or missing
      const hasSiteAdmin = normalizedMemberships.some((m) => m.is_site_admin);
      if (hasSiteAdmin) {
        permissions = ROLE_PRESETS.site_admin;
        rolePermissions = normalizedMemberships.flatMap((m) =>
          ROLE_PRESETS.site_admin.map((perm) => ({
            site_id: m.site_id,
            permission: perm,
          }))
        );
      } else if (normalizedMemberships.length > 0) {
        permissions = ROLE_PRESETS.site_editor;
        rolePermissions = normalizedMemberships.flatMap((m) =>
          ROLE_PRESETS.site_editor.map((perm) => ({
            site_id: m.site_id,
            permission: perm,
          }))
        );
      }
    }
  }

  return {
    user: { id: user.id, email: user.email },
    profile: profile as Profile,
    memberships: normalizedMemberships,
    sites,
    isSuperAdmin: Boolean(profile.is_super_admin),
    permissions,
    rolePermissions,
  };
}
