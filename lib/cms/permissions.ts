import type { StaffSession, Permission } from "@/lib/cms/types";

/** All permissions a super_admin implicitly owns */
export const ALL_PERMISSIONS: Permission[] = [
  "posts.read", "posts.write",
  "programs.read", "programs.write",
  "faqs.read", "faqs.write",
  "team.read", "team.write",
  "reports.read", "reports.write",
  "counters.read", "counters.write",
  "media.read", "media.write",
  "submissions.read", "submissions.write",
  "users.manage",
];

/** Preset bundles for quick assignment */
export const ROLE_PRESETS: Record<string, Permission[]> = {
  site_admin: ALL_PERMISSIONS,
  site_editor: [
    "posts.read", "posts.write",
    "programs.read", "programs.write",
    "faqs.read", "faqs.write",
    "team.read", "team.write",
    "reports.read", "reports.write",
    "counters.read", "counters.write",
    "media.read", "media.write",
  ],
  submissions_viewer: ["submissions.read"],
};

/** Human-readable labels for each permission */
export const PERMISSION_LABELS: Record<Permission, string> = {
  "posts.read": "View Posts",
  "posts.write": "Edit Posts",
  "programs.read": "View Projects",
  "programs.write": "Edit Projects",
  "faqs.read": "View FAQs",
  "faqs.write": "Edit FAQs",
  "team.read": "View Team",
  "team.write": "Edit Team",
  "reports.read": "View Reports",
  "reports.write": "Edit Reports",
  "counters.read": "View Counters",
  "counters.write": "Edit Counters",
  "media.read": "Browse Media",
  "media.write": "Upload/Delete Media",
  "submissions.read": "View Submissions",
  "submissions.write": "Manage Submissions",
  "users.manage": "Manage Users",
};

/** Permission groups for the UI */
export const PERMISSION_GROUPS: Array<{ label: string; perms: Permission[] }> = [
  { label: "Posts / News", perms: ["posts.read", "posts.write"] },
  { label: "Projects", perms: ["programs.read", "programs.write"] },
  { label: "FAQs", perms: ["faqs.read", "faqs.write"] },
  { label: "Team", perms: ["team.read", "team.write"] },
  { label: "Reports", perms: ["reports.read", "reports.write"] },
  { label: "Counters", perms: ["counters.read", "counters.write"] },
  { label: "Media", perms: ["media.read", "media.write"] },
  { label: "Submissions", perms: ["submissions.read", "submissions.write"] },
  { label: "Administration", perms: ["users.manage"] },
];

/**
 * Check if a session has a specific permission for a site.
 * super_admin always passes.
 * If siteId is specified, checks for global (site_id=null) or site-specific permissions.
 * Otherwise checks if the permission exists anywhere in the session.
 */
export function hasPermission(
  session: StaffSession | null,
  perm: Permission,
  siteId?: string | null,
): boolean {
  if (!session) return false;
  if (session.isSuperAdmin) return true;

  if (session.rolePermissions && session.rolePermissions.length > 0) {
    if (siteId) {
      return session.rolePermissions.some(
        (rp) => (rp.site_id === null || rp.site_id === siteId) && rp.permission === perm
      );
    }
    return session.rolePermissions.some((rp) => rp.permission === perm);
  }

  return session.permissions.includes(perm);
}

/**
 * Check if a session can manage users (super_admin or has users.manage).
 */
export function canManageUsers(session: StaffSession | null): boolean {
  return hasPermission(session, "users.manage");
}
