"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { getStaffSession } from "@/lib/cms/auth";
import { ALL_PERMISSIONS, ROLE_PRESETS } from "@/lib/cms/permissions";
import type { Permission } from "@/lib/cms/types";
import type { Profile, SiteMembership, RolePermission } from "@/lib/cms/types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function requireSession() {
  const session = await getStaffSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

async function audit(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  siteId: string | null,
  metadata: Record<string, unknown> = {},
) {
  try {
    const supabase = await createClient();
    await supabase.from("audit_events").insert({
      actor_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      site_id: siteId,
      metadata,
    });
  } catch {
    // Non-fatal if audit logging fails
  }
}

type ServiceSupabaseClient = ReturnType<typeof createServiceClient>;

// Graceful helpers for role_permissions table if not present in schema
async function safeRolePermissionsUpsert(
  supabase: ServiceSupabaseClient,
  rows: Array<{
    user_id: string;
    site_id: string | null;
    permission: Permission;
    granted_by: string;
  }>,
) {
  if (!rows || rows.length === 0) return;
  try {
    const { error } = await supabase
      .from("role_permissions")
      .upsert(rows, { onConflict: "user_id,site_id,permission" });
    if (error) {
      console.warn("role_permissions upsert notice:", error.message);
    }
  } catch (err) {
    console.warn("role_permissions table absent or unseeded:", err);
  }
}

async function safeRolePermissionsDelete(
  supabase: ServiceSupabaseClient,
  filter: { user_id: string; site_id?: string | null },
) {
  try {
    let query = supabase.from("role_permissions").delete().eq("user_id", filter.user_id);
    if (filter.site_id !== undefined) {
      query = filter.site_id ? query.eq("site_id", filter.site_id) : query.is("site_id", null);
    }
    const { error } = await query;
    if (error) {
      console.warn("role_permissions delete notice:", error.message);
    }
  } catch (err) {
    console.warn("role_permissions delete exception:", err);
  }
}

async function safeRolePermissionsInsert(
  supabase: ServiceSupabaseClient,
  rows: Array<{
    user_id: string;
    site_id: string | null;
    permission: Permission;
    granted_by: string;
  }>,
) {
  if (!rows || rows.length === 0) return;
  try {
    const { error } = await supabase.from("role_permissions").insert(rows);
    if (error) {
      console.warn("role_permissions insert notice:", error.message);
    }
  } catch (err) {
    console.warn("role_permissions insert exception:", err);
  }
}

// ---------------------------------------------------------------------------
// 1. listAllUsers
// ---------------------------------------------------------------------------

export async function listAllUsers(): Promise<
  Array<{ profile: Profile; memberships: SiteMembership[]; permissions: RolePermission[] }>
> {
  const session = await requireSession();
  if (!session.isSuperAdmin && !session.permissions?.includes("users.manage")) {
    throw new Error("Forbidden");
  }

  const supabase = await createClient();

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name");

  if (profilesError) throw new Error(profilesError.message);

  const { data: memberships, error: membershipsError } = await supabase
    .from("site_memberships")
    .select("*, site:sites(*)");

  if (membershipsError) throw new Error(membershipsError.message);

  let permissionsList: RolePermission[] = [];
  try {
    const { data: permissions, error: permsError } = await supabase
      .from("role_permissions")
      .select("*");
    if (!permsError && permissions) {
      permissionsList = permissions as RolePermission[];
    }
  } catch {
    // role_permissions table not present
  }

  // Fetch ban/suspension status from Supabase Auth admin
  const bannedMap = new Map<string, boolean>();
  try {
    const adminClient = createServiceClient();
    const { data: authData } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
    for (const u of authData?.users ?? []) {
      const isBanned = Boolean(u.banned_until && new Date(u.banned_until) > new Date());
      bannedMap.set(u.id, isBanned);
    }
  } catch (err) {
    console.warn("Could not query auth admin users list:", err);
  }

  return (profiles as Profile[]).map((profile) => {
    const userMemberships = ((memberships as SiteMembership[]) ?? [])
      .filter((m) => m.user_id === profile.id)
      .map((m) => ({
        ...m,
        is_site_admin: m.role === "super_admin" || Boolean(m.is_site_admin),
      }));

    let userPerms = permissionsList.filter((p) => p.user_id === profile.id);

    // If role_permissions is unseeded or table absent, synthesize permissions from profile + memberships
    if (userPerms.length === 0) {
      if (profile.is_super_admin) {
        userPerms = ALL_PERMISSIONS.map((perm) => ({
          id: `p-${profile.id}-${perm}`,
          user_id: profile.id,
          site_id: null,
          permission: perm,
          granted_by: null,
          created_at: profile.created_at,
        }));
      } else {
        userPerms = userMemberships.flatMap((m) => {
          const preset = m.is_site_admin ? ROLE_PRESETS.site_admin : ROLE_PRESETS.site_editor;
          return preset.map((perm) => ({
            id: `p-${profile.id}-${m.site_id}-${perm}`,
            user_id: profile.id,
            site_id: m.site_id,
            permission: perm,
            granted_by: null,
            created_at: m.created_at,
          }));
        });
      }
    }

    return {
      profile: {
        ...profile,
        is_suspended: bannedMap.get(profile.id) ?? false,
      },
      memberships: userMemberships,
      permissions: userPerms,
    };
  });
}

// ---------------------------------------------------------------------------
// 2. inviteUser
// ---------------------------------------------------------------------------

export async function inviteUser(
  formData: FormData,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const full_name = (formData.get("full_name") as string) ?? "";
    const site_ids_form = formData.getAll("site_ids").map(String).filter(Boolean);
    const site_id_single = (formData.get("site_id") as string) || null;
    const role_preset = (formData.get("role_preset") as string) || null;

    if (!email) return { error: "Email is required" };

    let targetSiteIds: string[] = [];
    if (site_ids_form.length > 0) {
      if (site_ids_form.includes("all")) {
        const { data: allSites } = await supabase.from("sites").select("id");
        targetSiteIds = allSites?.map((s) => s.id) ?? [];
      } else {
        targetSiteIds = site_ids_form;
      }
    } else if (site_id_single) {
      if (site_id_single === "all") {
        const { data: allSites } = await supabase.from("sites").select("id");
        targetSiteIds = allSites?.map((s) => s.id) ?? [];
      } else {
        targetSiteIds = [site_id_single];
      }
    }

    // Auth check
    if (!session.isSuperAdmin) {
      if (!session.permissions?.includes("users.manage")) {
        return { error: "Forbidden: missing users.manage permission" };
      }
      for (const sid of targetSiteIds) {
        const isMember = session.memberships.some((m) => m.site_id === sid);
        if (!isMember) {
          return { error: "Forbidden: you are not a member of one or more selected sites" };
        }
      }
    }

    const adminClient = createServiceClient();

    // Send invite
    const { data: inviteData, error: inviteError } =
      await adminClient.auth.admin.inviteUserByEmail(email, {
        data: { full_name },
      });

    if (inviteError) return { error: inviteError.message };

    const userId = inviteData.user?.id;
    if (!userId) return { error: "Failed to retrieve invited user ID" };

    // Determine role in site_memberships ('super_admin' | 'site_editor')
    const dbRole: "super_admin" | "site_editor" =
      role_preset === "site_admin" || role_preset === "super_admin"
        ? "super_admin"
        : "site_editor";

    // Site memberships
    if (targetSiteIds.length > 0) {
      const membershipRows = targetSiteIds.map((sid) => ({
        user_id: userId,
        site_id: sid,
        role: dbRole,
      }));
      await supabase
        .from("site_memberships")
        .upsert(membershipRows, { onConflict: "user_id,site_id" });
    }

    // If super admin preset, grant is_super_admin
    if (role_preset === "super_admin") {
      await supabase.from("profiles").update({ is_super_admin: true }).eq("id", userId);
    }

    // Role permissions (safe)
    if (role_preset && ROLE_PRESETS[role_preset]) {
      const permRows: Array<{
        user_id: string;
        site_id: string | null;
        permission: Permission;
        granted_by: string;
      }> = [];

      if (targetSiteIds.length > 0) {
        for (const sid of targetSiteIds) {
          for (const perm of ROLE_PRESETS[role_preset]) {
            permRows.push({
              user_id: userId,
              site_id: sid,
              permission: perm,
              granted_by: session.user.id,
            });
          }
        }
      } else {
        for (const perm of ROLE_PRESETS[role_preset]) {
          permRows.push({
            user_id: userId,
            site_id: null,
            permission: perm,
            granted_by: session.user.id,
          });
        }
      }

      await safeRolePermissionsUpsert(supabase, permRows);
    }

    await audit(session.user.id, "invite_user", "profiles", userId, null, {
      email,
      role_preset,
      sites: targetSiteIds,
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 3. createUserWithPassword
// ---------------------------------------------------------------------------

export async function createUserWithPassword(
  formData: FormData,
): Promise<{ success: true; userId: string } | { error: string }> {
  try {
    const session = await requireSession();
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const full_name = (formData.get("full_name") as string) ?? "";
    const site_ids_form = formData.getAll("site_ids").map(String).filter(Boolean);
    const site_id_single = (formData.get("site_id") as string) || null;
    const role_preset = (formData.get("role_preset") as string) || null;

    if (!email || !password) return { error: "Email and password are required" };

    let targetSiteIds: string[] = [];
    if (site_ids_form.length > 0) {
      if (site_ids_form.includes("all")) {
        const { data: allSites } = await supabase.from("sites").select("id");
        targetSiteIds = allSites?.map((s) => s.id) ?? [];
      } else {
        targetSiteIds = site_ids_form;
      }
    } else if (site_id_single) {
      if (site_id_single === "all") {
        const { data: allSites } = await supabase.from("sites").select("id");
        targetSiteIds = allSites?.map((s) => s.id) ?? [];
      } else {
        targetSiteIds = [site_id_single];
      }
    }

    // Auth check
    if (!session.isSuperAdmin) {
      if (!session.permissions?.includes("users.manage")) {
        return { error: "Forbidden: missing users.manage permission" };
      }
      for (const sid of targetSiteIds) {
        const isMember = session.memberships.some((m) => m.site_id === sid);
        if (!isMember) {
          return { error: "Forbidden: you are not a member of one or more selected sites" };
        }
      }
    }

    const adminClient = createServiceClient();

    let userId: string | undefined;

    const { data: createData, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name },
      });

    if (createError) {
      if (
        createError.message.toLowerCase().includes("already") ||
        createError.message.toLowerCase().includes("registered")
      ) {
        // User was already created in Auth
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", email)
          .maybeSingle();

        if (existingProfile?.id) {
          userId = existingProfile.id;
          await adminClient.auth.admin.updateUserById(existingProfile.id, { password });
        } else {
          return { error: createError.message };
        }
      } else {
        return { error: createError.message };
      }
    } else {
      userId = createData.user?.id;
    }

    if (!userId) return { error: "Failed to retrieve user ID" };

    // Determine role in site_memberships ('super_admin' | 'site_editor')
    const dbRole: "super_admin" | "site_editor" =
      role_preset === "site_admin" || role_preset === "super_admin"
        ? "super_admin"
        : "site_editor";

    // Site memberships
    if (targetSiteIds.length > 0) {
      const membershipRows = targetSiteIds.map((sid) => ({
        user_id: userId,
        site_id: sid,
        role: dbRole,
      }));
      await supabase
        .from("site_memberships")
        .upsert(membershipRows, { onConflict: "user_id,site_id" });
    }

    // If super admin preset, grant is_super_admin
    if (role_preset === "super_admin") {
      await supabase.from("profiles").update({ is_super_admin: true }).eq("id", userId);
    }

    // Role permissions (safe)
    if (role_preset && ROLE_PRESETS[role_preset]) {
      const permRows: Array<{
        user_id: string;
        site_id: string | null;
        permission: Permission;
        granted_by: string;
      }> = [];

      if (targetSiteIds.length > 0) {
        for (const sid of targetSiteIds) {
          for (const perm of ROLE_PRESETS[role_preset]) {
            permRows.push({
              user_id: userId,
              site_id: sid,
              permission: perm,
              granted_by: session.user.id,
            });
          }
        }
      } else {
        for (const perm of ROLE_PRESETS[role_preset]) {
          permRows.push({
            user_id: userId,
            site_id: null,
            permission: perm,
            granted_by: session.user.id,
          });
        }
      }

      await safeRolePermissionsUpsert(supabase, permRows);
    }

    await audit(
      session.user.id,
      "create_user",
      "profiles",
      userId,
      null,
      { email, role_preset, sites: targetSiteIds },
    );

    revalidatePath("/admin/users");
    return { success: true, userId };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 4. updateUserPermissions
// ---------------------------------------------------------------------------

export async function updateUserPermissions(
  userId: string,
  siteId: string | null,
  permissions: Permission[],
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();

    // Auth check
    if (!session.isSuperAdmin) {
      if (!session.permissions?.includes("users.manage")) {
        return { error: "Forbidden: missing users.manage permission" };
      }
      if (siteId) {
        const isMember = session.memberships.some((m) => m.site_id === siteId);
        if (!isMember) {
          return { error: "Forbidden: you are not a member of that site" };
        }
      }
    }

    const supabase = await createClient();

    // Cannot modify another super_admin's permissions unless caller is super_admin
    if (!session.isSuperAdmin) {
      const { data: targetProfile } = await supabase
        .from("profiles")
        .select("is_super_admin")
        .eq("id", userId)
        .maybeSingle();
      if (targetProfile?.is_super_admin) {
        return { error: "Forbidden: cannot modify a super admin's permissions" };
      }
    }

    // Sync site_memberships role if siteId is present
    if (siteId) {
      const isSiteAdmin = permissions.includes("users.manage");
      await supabase
        .from("site_memberships")
        .update({ role: isSiteAdmin ? "super_admin" : "site_editor" })
        .eq("user_id", userId)
        .eq("site_id", siteId);
    }

    // Delete existing permissions for (userId, siteId)
    await safeRolePermissionsDelete(supabase, { user_id: userId, site_id: siteId });

    // Insert new permissions
    if (permissions.length > 0) {
      const permRows = permissions.map((perm) => ({
        user_id: userId,
        site_id: siteId,
        permission: perm,
        granted_by: session.user.id,
      }));
      await safeRolePermissionsInsert(supabase, permRows);
    }

    await audit(
      session.user.id,
      "update_permissions",
      "role_permissions",
      userId,
      siteId,
      { permissions },
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 5. setUserSiteAdmin
// ---------------------------------------------------------------------------

export async function setUserSiteAdmin(
  userId: string,
  siteId: string,
  isSiteAdmin: boolean,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();

    if (!session.isSuperAdmin) {
      return { error: "Forbidden: only super admins can set site admin status" };
    }

    const supabase = await createClient();

    const dbRole: "super_admin" | "site_editor" = isSiteAdmin ? "super_admin" : "site_editor";

    const { error: updateError } = await supabase
      .from("site_memberships")
      .update({ role: dbRole })
      .eq("user_id", userId)
      .eq("site_id", siteId);

    if (updateError) return { error: updateError.message };

    // If promoting to site_admin, upsert full site_admin permission preset
    if (isSiteAdmin && ROLE_PRESETS.site_admin) {
      const permRows = ROLE_PRESETS.site_admin.map((perm: Permission) => ({
        user_id: userId,
        site_id: siteId,
        permission: perm,
        granted_by: session.user.id,
      }));
      await safeRolePermissionsUpsert(supabase, permRows);
    }

    await audit(
      session.user.id,
      isSiteAdmin ? "promote_site_admin" : "demote_site_admin",
      "site_memberships",
      userId,
      siteId,
      { role: dbRole },
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 6. removeUserFromSite
// ---------------------------------------------------------------------------

export async function removeUserFromSite(
  userId: string,
  siteId: string,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();

    // Cannot remove yourself
    if (session.user.id === userId) {
      return { error: "Cannot remove yourself from a site" };
    }

    // Auth check
    if (!session.isSuperAdmin) {
      if (!session.permissions?.includes("users.manage")) {
        return { error: "Forbidden: missing users.manage permission" };
      }
      const isMember = session.memberships.some((m) => m.site_id === siteId);
      if (!isMember) {
        return { error: "Forbidden: you are not a member of that site" };
      }
    }

    const supabase = await createClient();

    const { error: memberError } = await supabase
      .from("site_memberships")
      .delete()
      .eq("user_id", userId)
      .eq("site_id", siteId);

    if (memberError) return { error: memberError.message };

    await safeRolePermissionsDelete(supabase, { user_id: userId, site_id: siteId });

    await audit(
      session.user.id,
      "remove_user_from_site",
      "site_memberships",
      userId,
      siteId,
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 7. addUserToSite
// ---------------------------------------------------------------------------

export async function addUserToSite(
  userId: string,
  siteId: string, // UUID or "all"
  rolePreset?: string,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();
    const supabase = await createClient();

    let targetSiteIds: string[] = [];
    if (siteId === "all") {
      const { data: allSites } = await supabase.from("sites").select("id");
      targetSiteIds = allSites?.map((s) => s.id) ?? [];
    } else {
      targetSiteIds = [siteId];
    }

    // Auth check
    if (!session.isSuperAdmin) {
      if (!session.permissions?.includes("users.manage")) {
        return { error: "Forbidden: missing users.manage permission" };
      }
      for (const sid of targetSiteIds) {
        const isMember = session.memberships.some((m) => m.site_id === sid);
        if (!isMember) {
          return { error: "Forbidden: you are not a member of one or more requested sites" };
        }
      }
    }

    const dbRole: "super_admin" | "site_editor" =
      rolePreset === "site_admin" || rolePreset === "super_admin"
        ? "super_admin"
        : "site_editor";

    if (targetSiteIds.length > 0) {
      const membershipRows = targetSiteIds.map((sid) => ({
        user_id: userId,
        site_id: sid,
        role: dbRole,
      }));

      // Upsert into site_memberships
      const { error: memberError } = await supabase
        .from("site_memberships")
        .upsert(membershipRows, { onConflict: "user_id,site_id" });

      if (memberError) return { error: memberError.message };

      // Role permissions if preset provided
      if (rolePreset && ROLE_PRESETS[rolePreset]) {
        const permRows = targetSiteIds.flatMap((sid) =>
          ROLE_PRESETS[rolePreset].map((perm: Permission) => ({
            user_id: userId,
            site_id: sid,
            permission: perm,
            granted_by: session.user.id,
          }))
        );
        await safeRolePermissionsUpsert(supabase, permRows);
      }
    }

    await audit(
      session.user.id,
      "add_user_to_site",
      "site_memberships",
      userId,
      siteId === "all" ? null : siteId,
      { role_preset: rolePreset ?? null, sites: targetSiteIds },
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 7b. applyPresetToAllAssignedSites
// ---------------------------------------------------------------------------

export async function applyPresetToAllAssignedSites(
  userId: string,
  rolePreset: string,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();
    if (!session.isSuperAdmin && !session.permissions?.includes("users.manage")) {
      return { error: "Forbidden: missing users.manage permission" };
    }

    const supabase = await createClient();

    const { data: memberships } = await supabase
      .from("site_memberships")
      .select("site_id")
      .eq("user_id", userId);

    const siteIds = memberships?.map((m) => m.site_id) ?? [];
    if (!siteIds.length) {
      return { error: "User has no site memberships to apply preset to." };
    }

    const dbRole: "super_admin" | "site_editor" =
      rolePreset === "site_admin" || rolePreset === "super_admin"
        ? "super_admin"
        : "site_editor";

    // Update site_memberships roles
    for (const sid of siteIds) {
      await supabase
        .from("site_memberships")
        .update({ role: dbRole })
        .eq("user_id", userId)
        .eq("site_id", sid);
      await safeRolePermissionsDelete(supabase, { user_id: userId, site_id: sid });
    }

    if (ROLE_PRESETS[rolePreset]) {
      const permRows = siteIds.flatMap((sid) =>
        ROLE_PRESETS[rolePreset].map((perm: Permission) => ({
          user_id: userId,
          site_id: sid,
          permission: perm,
          granted_by: session.user.id,
        }))
      );
      await safeRolePermissionsInsert(supabase, permRows);
    }

    await audit(
      session.user.id,
      "apply_preset_all_sites",
      "role_permissions",
      userId,
      null,
      { role_preset: rolePreset, sites: siteIds },
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 8. toggleUserSuspension & deactivateUser
// ---------------------------------------------------------------------------

export async function toggleUserSuspension(
  userId: string,
  suspend: boolean,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();

    if (!session.isSuperAdmin && !session.permissions?.includes("users.manage")) {
      return { error: "Forbidden: missing users.manage permission" };
    }

    if (session.user.id === userId && suspend) {
      return { error: "You cannot suspend your own account." };
    }

    const supabase = await createClient();
    const { data: targetProfile } = await supabase
      .from("profiles")
      .select("is_super_admin")
      .eq("id", userId)
      .maybeSingle();

    if (targetProfile?.is_super_admin && !session.isSuperAdmin) {
      return { error: "Forbidden: only super admins can suspend other super admins." };
    }

    const adminClient = createServiceClient();
    const bannedUntil = suspend ? new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString() : "none";

    const { error: banError } = await adminClient.auth.admin.updateUserById(userId, {
      ban_duration: suspend ? "876000h" : "none",
    });

    if (banError) {
      const { error: banUntilError } = await adminClient.auth.admin.updateUserById(userId, {
        ban_duration: suspend ? bannedUntil : "none",
      });
      if (banUntilError) return { error: banUntilError.message };
    }

    await audit(
      session.user.id,
      suspend ? "suspend_user" : "reactivate_user",
      "profiles",
      userId,
      null,
      { suspended: suspend },
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deactivateUser(
  userId: string,
): Promise<{ success: true } | { error: string }> {
  return toggleUserSuspension(userId, true);
}

// ---------------------------------------------------------------------------
// 9. changeUserPassword
// ---------------------------------------------------------------------------

export async function changeUserPassword(
  userId: string,
  newPassword: string,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();

    // Check permissions
    if (!session.isSuperAdmin && !session.permissions?.includes("users.manage")) {
      return { error: "Forbidden: missing users.manage permission" };
    }

    if (!newPassword || newPassword.length < 8) {
      return { error: "Password must be at least 8 characters long." };
    }

    const supabase = await createClient();
    const { data: targetProfile } = await supabase
      .from("profiles")
      .select("is_super_admin")
      .eq("id", userId)
      .maybeSingle();

    if (targetProfile?.is_super_admin && !session.isSuperAdmin) {
      return { error: "Forbidden: only super admins can change another super admin's password." };
    }

    const adminClient = createServiceClient();
    const { error: updateError } = await adminClient.auth.admin.updateUserById(userId, {
      password: newPassword,
    });

    if (updateError) return { error: updateError.message };

    await audit(
      session.user.id,
      "change_user_password",
      "profiles",
      userId,
      null,
      {},
    );

    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 10. updateUserProfile
// ---------------------------------------------------------------------------

export async function updateUserProfile(
  userId: string,
  data: {
    full_name?: string;
    email?: string;
    is_super_admin?: boolean;
  },
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();

    if (!session.isSuperAdmin && !session.permissions?.includes("users.manage")) {
      return { error: "Forbidden: missing users.manage permission" };
    }

    const supabase = await createClient();
    const adminClient = createServiceClient();

    // Fetch existing profile
    const { data: targetProfile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (!targetProfile) {
      return { error: "User profile not found." };
    }

    // Role modification checks
    if (data.is_super_admin !== undefined) {
      if (!session.isSuperAdmin) {
        return { error: "Forbidden: only super admins can change super admin status." };
      }
      if (session.user.id === userId && data.is_super_admin === false) {
        return { error: "You cannot revoke your own Super Admin access." };
      }
    }

    // Sync email and name with Supabase Auth
    const authUpdates: { email?: string; email_confirm?: boolean; user_metadata?: Record<string, unknown> } = {};
    if (data.email && data.email !== targetProfile.email) {
      authUpdates.email = data.email.trim();
      authUpdates.email_confirm = true;
    }
    if (data.full_name !== undefined) {
      authUpdates.user_metadata = { full_name: data.full_name.trim() };
    }

    if (Object.keys(authUpdates).length > 0) {
      const { error: authError } = await adminClient.auth.admin.updateUserById(userId, authUpdates);
      if (authError) return { error: authError.message };
    }

    // Update profiles table
    const profileUpdates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (data.full_name !== undefined) profileUpdates.full_name = data.full_name.trim();
    if (data.email !== undefined) profileUpdates.email = data.email.trim();
    if (data.is_super_admin !== undefined) profileUpdates.is_super_admin = data.is_super_admin;

    const { error: profileError } = await supabase
      .from("profiles")
      .update(profileUpdates)
      .eq("id", userId);

    if (profileError) return { error: profileError.message };

    await audit(
      session.user.id,
      "update_user_profile",
      "profiles",
      userId,
      null,
      profileUpdates,
    );

    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${userId}`);
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}

// ---------------------------------------------------------------------------
// 11. deleteUser
// ---------------------------------------------------------------------------

export async function deleteUser(
  userId: string,
): Promise<{ success: true } | { error: string }> {
  try {
    const session = await requireSession();

    if (!session.isSuperAdmin) {
      return { error: "Forbidden: only super admins can delete users" };
    }

    if (session.user.id === userId) {
      return { error: "You cannot delete your own account." };
    }

    const adminClient = createServiceClient();
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId);

    if (deleteError) return { error: deleteError.message };

    await audit(
      session.user.id,
      "delete_user",
      "profiles",
      userId,
      null,
      {},
    );

    revalidatePath("/admin/users");
    return { success: true };
  } catch (err: unknown) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}
