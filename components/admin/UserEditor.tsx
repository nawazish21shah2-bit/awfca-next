"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithPassword,
  updateUserPermissions,
  addUserToSite,
  removeUserFromSite,
  applyPresetToAllAssignedSites,
  changeUserPassword,
  updateUserProfile,
  toggleUserSuspension,
  deleteUser,
} from "@/lib/cms/user-actions";
import {
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
  ROLE_PRESETS,
} from "@/lib/cms/permissions";
import { AdminAlert } from "@/components/admin/AdminAlert";
import type {
  Profile,
  SiteMembership,
  RolePermission,
  Site,
  Permission,
} from "@/lib/cms/types";

type UserData = {
  profile: Profile;
  memberships: SiteMembership[];
  permissions: RolePermission[];
};

interface UserEditorProps {
  user?: UserData;
  sites: Site[];
  currentUserId: string;
  isSuperAdmin: boolean;
}

type AlertState = { kind: "success" | "error"; message: string } | null;

// ─── Create Mode ─────────────────────────────────────────────────────────────

function CreateUserForm({ sites }: { sites: Site[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [alert, setAlert] = useState<AlertState>(null);

  const [selectedSites, setSelectedSites] = useState<string[]>(
    sites.map((s) => s.id)
  );
  const [assignAll, setAssignAll] = useState<boolean>(true);

  function handleToggleAll(checked: boolean) {
    setAssignAll(checked);
    setSelectedSites(checked ? sites.map((s) => s.id) : []);
  }

  function handleToggleSite(siteId: string, checked: boolean) {
    setSelectedSites((prev) => {
      const next = checked
        ? [...prev, siteId]
        : prev.filter((id) => id !== siteId);
      setAssignAll(next.length === sites.length && sites.length > 0);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setAlert(null);

    fd.delete("site_ids");
    if (assignAll) {
      fd.append("site_ids", "all");
    } else {
      for (const sid of selectedSites) {
        fd.append("site_ids", sid);
      }
    }

    startTransition(async () => {
      try {
        const result = await createUserWithPassword(fd);
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({ kind: "success", message: "Account created successfully." });
          router.push("/admin/users");
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to create user.",
        });
      }
    });
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {alert && (
        <AdminAlert variant={alert.kind} onClose={() => setAlert(null)}>
          {alert.message}
        </AdminAlert>
      )}

      <div className="admin-form__row">
        <div>
          <label className="admin-form__label" htmlFor="email">
            Email address <span className="admin-required" aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="admin-form__input"
            placeholder="staff@example.org"
            autoComplete="off"
          />
        </div>
        <div>
          <label className="admin-form__label" htmlFor="full_name">
            Full name
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            className="admin-form__input"
            placeholder="e.g. Ali Khan"
          />
        </div>
      </div>

      <div className="admin-form__row">
        <div>
          <label className="admin-form__label" htmlFor="password">
            Password <span className="admin-required" aria-hidden="true">*</span>
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            className="admin-form__input"
            autoComplete="new-password"
          />
          <p className="admin-hint" style={{ marginTop: "0.35rem" }}>
            Minimum 8 characters.
          </p>
        </div>
        <div>
          <label className="admin-form__label" htmlFor="role_preset">
            Role preset
          </label>
          <select id="role_preset" name="role_preset" className="admin-select">
            <option value="site_editor">Site Editor (Standard staff)</option>
            <option value="site_admin">Site Admin (Full access + manage users)</option>
            <option value="submissions_viewer">Submissions Viewer (Inquiries only)</option>
            <option value="">— None (Configure custom permissions later) —</option>
          </select>
          <p className="admin-hint" style={{ marginTop: "0.35rem" }}>
            Grants matching permissions across all selected sites.
          </p>
        </div>
      </div>

      {/* Flexible Site Assignment */}
      <div className="admin-site-picker">
        <div className="admin-site-picker__header">
          <label className="admin-form__label" style={{ marginBottom: 0 }}>
            Site Access
          </label>
          <span className="admin-site-picker__count">
            {assignAll
              ? "All sites selected"
              : `${selectedSites.length} of ${sites.length} regions selected`}
          </span>
        </div>

        <div className="admin-site-picker__panel">
          {/* Master toggle */}
          <div className="admin-site-picker__master">
            <label className="admin-site-picker__master-label">
              <input
                type="checkbox"
                checked={assignAll}
                onChange={(e) => handleToggleAll(e.target.checked)}
              />
              <span>
                ★ All Sites ({sites.length}{" "}
                {sites.length === 1 ? "region" : "regions"}:{" "}
                {sites.map((s) => s.code.toUpperCase()).join(", ")})
              </span>
            </label>
            <span
              className={`admin-site-picker__mode-pill ${
                assignAll
                  ? "admin-site-picker__mode-pill--all"
                  : "admin-site-picker__mode-pill--partial"
              }`}
            >
              {assignAll ? "Full Multisite" : "Specific Sites"}
            </span>
          </div>

          {/* Individual site checkboxes */}
          <div className="admin-site-picker__grid">
            {sites.map((s) => {
              const isChecked = selectedSites.includes(s.id);
              return (
                <label
                  key={s.id}
                  className={`admin-site-picker__item ${
                    isChecked ? "admin-site-picker__item--checked" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => handleToggleSite(s.id, e.target.checked)}
                  />
                  <span>
                    {s.name}
                    <strong className="admin-site-picker__code">
                      ({s.code.toUpperCase()})
                    </strong>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
        <p className="admin-hint" style={{ marginTop: "0.45rem" }}>
          You can assign the user to all sites or pick specific regional sites.
        </p>
      </div>

      <div className="admin-form-actions">
        <button
          type="submit"
          disabled={pending}
          className="admin-btn admin-btn--primary"
        >
          {pending ? "Creating…" : "Create account"}
        </button>
        <Link href="/admin/users" className="admin-btn admin-btn--ghost">
          Cancel
        </Link>
      </div>
    </form>
  );
}

// ─── Edit Mode ────────────────────────────────────────────────────────────────

function EditUserForm({
  user,
  sites,
  currentUserId,
  isSuperAdmin,
}: {
  user: UserData;
  sites: Site[];
  currentUserId: string;
  isSuperAdmin: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [alert, setAlert] = useState<AlertState>(null);

  const isSelf = user.profile.id === currentUserId;
  const isSuspended = Boolean(user.profile.is_suspended);

  // Profile fields state
  const [fullName, setFullName] = useState(user.profile.full_name ?? "");
  const [email, setEmail] = useState(user.profile.email ?? "");
  const [userIsSuperAdmin, setUserIsSuperAdmin] = useState(user.profile.is_super_admin);
  const [profilePending, startProfileTransition] = useTransition();

  // Password fields state
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordPending, startPasswordTransition] = useTransition();

  // Danger actions state
  const [suspendPending, startSuspendTransition] = useTransition();
  const [deletePending, startDeleteTransition] = useTransition();

  // Permissions state per site
  const initialPermsBySite: Record<string, Set<Permission>> = {};
  for (const rp of user.permissions) {
    const key = rp.site_id ?? "__global__";
    if (!initialPermsBySite[key]) initialPermsBySite[key] = new Set();
    initialPermsBySite[key].add(rp.permission);
  }

  const [permsBySite, setPermsBySite] = useState<Record<string, Set<Permission>>>(
    () => {
      const copy: Record<string, Set<Permission>> = {};
      for (const [k, v] of Object.entries(initialPermsBySite)) {
        copy[k] = new Set(v);
      }
      return copy;
    }
  );

  const memberSiteIds = user.memberships.map((m) => m.site_id);

  // Add site state
  const [addingSite, setAddingSite] = useState<string>("");
  const [addingPreset, setAddingPreset] = useState<string>("site_editor");
  const [addPending, startAddTransition] = useTransition();

  // Batch preset state
  const [batchPreset, setBatchPreset] = useState<string>("site_editor");
  const [batchPending, startBatchTransition] = useTransition();

  // Handlers
  function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    setAlert(null);
    startProfileTransition(async () => {
      try {
        const payload: { full_name?: string; email?: string; is_super_admin?: boolean } = {
          full_name: fullName,
          email: email,
        };
        if (isSuperAdmin && !isSelf) {
          payload.is_super_admin = userIsSuperAdmin;
        }

        const result = await updateUserProfile(user.profile.id, payload);
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({ kind: "success", message: "User profile updated successfully." });
          router.refresh();
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to update profile.",
        });
      }
    });
  }

  function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!newPassword || newPassword.length < 8) {
      setAlert({ kind: "error", message: "Password must be at least 8 characters long." });
      return;
    }

    setAlert(null);
    startPasswordTransition(async () => {
      try {
        const result = await changeUserPassword(user.profile.id, newPassword);
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({ kind: "success", message: "Password updated successfully." });
          setNewPassword("");
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to update password.",
        });
      }
    });
  }

  function handleToggleSuspend() {
    const willSuspend = !isSuspended;
    const displayName = user.profile.full_name ?? user.profile.email;
    const promptMsg = willSuspend
      ? `Suspend ${displayName}? They will immediately be logged out and cannot sign in.`
      : `Reactivate ${displayName}? Their account will be restored.`;

    if (!window.confirm(promptMsg)) return;

    setAlert(null);
    startSuspendTransition(async () => {
      try {
        const result = await toggleUserSuspension(user.profile.id, willSuspend);
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({
            kind: "success",
            message: willSuspend ? "User account suspended." : "User account reactivated.",
          });
          router.refresh();
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to update suspension status.",
        });
      }
    });
  }

  function handleDeleteUser() {
    const displayName = user.profile.full_name ?? user.profile.email;
    if (
      !window.confirm(
        `Are you sure you want to permanently delete the account for ${displayName}? This action cannot be undone.`
      )
    ) {
      return;
    }

    setAlert(null);
    startDeleteTransition(async () => {
      try {
        const result = await deleteUser(user.profile.id);
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          router.push("/admin/users");
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to delete user.",
        });
      }
    });
  }

  function handleApplyBatchPreset() {
    if (
      !window.confirm(
        `Apply "${batchPreset}" preset to all ${user.memberships.length} sites this user belongs to?`
      )
    )
      return;
    setAlert(null);
    startBatchTransition(async () => {
      try {
        const result = await applyPresetToAllAssignedSites(
          user.profile.id,
          batchPreset
        );
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({
            kind: "success",
            message: `Applied "${batchPreset}" preset to all assigned sites.`,
          });
          router.refresh();
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to apply preset.",
        });
      }
    });
  }

  function togglePerm(siteKey: string, perm: Permission, checked: boolean) {
    setPermsBySite((prev) => {
      const next = { ...prev };
      next[siteKey] = new Set(prev[siteKey] ?? []);
      if (checked) {
        next[siteKey].add(perm);
      } else {
        next[siteKey].delete(perm);
      }
      return next;
    });
  }

  function applyPreset(siteKey: string, preset: string) {
    const perms = ROLE_PRESETS[preset] ?? [];
    setPermsBySite((prev) => ({
      ...prev,
      [siteKey]: new Set(perms),
    }));
  }

  function handleSave(siteKey: string) {
    setAlert(null);
    startTransition(async () => {
      try {
        const siteId = siteKey === "__global__" ? null : siteKey;
        const permsArr = Array.from(permsBySite[siteKey] ?? []);
        const result = await updateUserPermissions(user.profile.id, siteId, permsArr);
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({ kind: "success", message: "Permissions saved successfully." });
          router.refresh();
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to save permissions.",
        });
      }
    });
  }

  function handleAddSite() {
    if (!addingSite) return;
    startAddTransition(async () => {
      try {
        const result = await addUserToSite(
          user.profile.id,
          addingSite,
          addingPreset || undefined
        );
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({
            kind: "success",
            message:
              addingSite === "all"
                ? "User assigned to all remaining sites."
                : "User added to site.",
          });
          setAddingSite("");
          router.refresh();
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to add user to site.",
        });
      }
    });
  }

  async function handleRemoveSite(siteId: string, siteName: string) {
    if (
      !window.confirm(
        `Remove user from ${siteName}? This will also delete their permissions for that site.`
      )
    )
      return;
    startTransition(async () => {
      try {
        const result = await removeUserFromSite(user.profile.id, siteId);
        if ("error" in result) {
          setAlert({ kind: "error", message: result.error });
        } else {
          setAlert({ kind: "success", message: `Removed from ${siteName}.` });
          router.refresh();
        }
      } catch (err: unknown) {
        setAlert({
          kind: "error",
          message: err instanceof Error ? err.message : "Failed to remove from site.",
        });
      }
    });
  }

  const unassignedSites = sites.filter((s) => !memberSiteIds.includes(s.id));

  return (
    <div>
      {alert && (
        <AdminAlert variant={alert.kind} onClose={() => setAlert(null)}>
          {alert.message}
        </AdminAlert>
      )}

      {/* Identity Summary Card */}
      <div className="admin-card" style={{ marginBottom: "1.5rem" }}>
        <div className="admin-user-identity">
          <div className="admin-user-identity__field">
            <div className="admin-user-identity__label">Email</div>
            <div className="admin-user-identity__value">{user.profile.email}</div>
          </div>
          <div className="admin-user-identity__field">
            <div className="admin-user-identity__label">Name</div>
            <div className="admin-user-identity__value">
              {user.profile.full_name ?? "—"}
              {isSelf && (
                <span
                  className="admin-badge admin-badge--blue admin-badge--xs"
                  style={{ marginLeft: "0.4rem" }}
                >
                  You
                </span>
              )}
            </div>
          </div>
          <div className="admin-user-identity__field">
            <div className="admin-user-identity__label">Account type</div>
            <div className="admin-user-identity__value">
              <span
                className={`admin-badge ${
                  user.profile.is_super_admin
                    ? "admin-badge--purple"
                    : "admin-badge--blue"
                }`}
              >
                {user.profile.is_super_admin ? "Super Admin" : "Staff"}
              </span>
            </div>
          </div>
          <div className="admin-user-identity__field">
            <div className="admin-user-identity__label">Account status</div>
            <div className="admin-user-identity__value">
              {isSuspended ? (
                <span className="admin-badge admin-badge--red">Suspended</span>
              ) : (
                <span className="admin-badge admin-badge--green">Active</span>
              )}
            </div>
          </div>
          <div className="admin-user-identity__field">
            <div className="admin-user-identity__label">Assigned sites</div>
            <div className="admin-user-identity__value">
              {user.profile.is_super_admin ? (
                <span className="admin-badge admin-badge--purple">★ All Sites</span>
              ) : user.memberships.length === 0 ? (
                <span className="admin-sites-none">None assigned</span>
              ) : (
                <div className="admin-sites-cell">
                  {user.memberships.map((m) => {
                    const s = sites.find((site) => site.id === m.site_id);
                    return (
                      <span
                        key={m.id}
                        className="admin-badge admin-badge--blue admin-badge--xs"
                        title={s?.name}
                      >
                        {s?.code?.toUpperCase() ?? m.site_id.slice(0, 6)}
                        {m.is_site_admin && " ★"}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Account Settings & Security Panels */}
      <div className="admin-mgmt-grid">
        {/* Profile Details Form */}
        <form onSubmit={handleUpdateProfile} className="admin-mgmt-card">
          <div className="admin-mgmt-card__header">
            <h3 className="admin-mgmt-card__title">
              <span>👤</span> Edit Profile Details
            </h3>
          </div>
          <div className="admin-mgmt-card__body">
            <div>
              <label className="admin-form__label" htmlFor="edit-name">
                Full Name
              </label>
              <input
                id="edit-name"
                type="text"
                className="admin-form__input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ali Khan"
              />
            </div>
            <div>
              <label className="admin-form__label" htmlFor="edit-email">
                Email Address <span className="admin-required" aria-hidden="true">*</span>
              </label>
              <input
                id="edit-email"
                type="email"
                required
                className="admin-form__input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {isSuperAdmin && !isSelf && (
              <div style={{ marginTop: "0.25rem" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    cursor: "pointer",
                    fontSize: "0.86rem",
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={userIsSuperAdmin}
                    onChange={(e) => setUserIsSuperAdmin(e.target.checked)}
                    style={{ width: "16px", height: "16px", accentColor: "var(--admin-accent, #d53f34)" }}
                  />
                  <span>Grant Super Admin (Global Access to All Sites)</span>
                </label>
                <p className="admin-hint" style={{ fontSize: "0.78rem", marginTop: "0.25rem" }}>
                  Super admins have unrestricted access across all sites, settings, and user accounts.
                </p>
              </div>
            )}

            <div style={{ marginTop: "auto", paddingTop: "0.75rem" }}>
              <button
                type="submit"
                disabled={profilePending}
                className="admin-btn admin-btn--primary admin-btn--sm"
              >
                {profilePending ? "Saving profile…" : "Save profile changes"}
              </button>
            </div>
          </div>
        </form>

        {/* Change Password Form */}
        <form onSubmit={handleChangePassword} className="admin-mgmt-card">
          <div className="admin-mgmt-card__header">
            <h3 className="admin-mgmt-card__title">
              <span>🔑</span> Change Password
            </h3>
          </div>
          <div className="admin-mgmt-card__body">
            <div>
              <label className="admin-form__label" htmlFor="new-password">
                New Password
              </label>
              <div className="admin-password-input-wrap">
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  className="admin-form__input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min. 8 characters)"
                  minLength={8}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="admin-password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <p className="admin-hint" style={{ fontSize: "0.78rem", marginTop: "0.35rem" }}>
                Admin password reset applies immediately. The user will need to log in with this new password.
              </p>
            </div>

            <div style={{ marginTop: "auto", paddingTop: "0.75rem" }}>
              <button
                type="submit"
                disabled={passwordPending || !newPassword}
                className="admin-btn admin-btn--ghost admin-btn--sm"
              >
                {passwordPending ? "Updating password…" : "Update password"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Danger Zone: Suspend & Delete (Visible to Super Admin) */}
      {isSuperAdmin && !isSelf && (
        <div className="admin-danger-zone">
          <div className="admin-danger-zone__header">
            <h3 className="admin-danger-zone__title">
              <span>⚠️</span> Account Status & Danger Zone
            </h3>
          </div>

          {/* Suspend / Reactivate row */}
          <div className="admin-danger-zone__row">
            <div className="admin-danger-zone__info">
              <div className="admin-danger-zone__label">
                {isSuspended ? "Reactivate Account" : "Suspend Account"}
              </div>
              <div className="admin-danger-zone__desc">
                {isSuspended
                  ? "This user is currently suspended. Reactivating will restore their access to login."
                  : "Suspending this account immediately revokes login permissions and active sessions."}
              </div>
            </div>
            <button
              type="button"
              disabled={suspendPending}
              onClick={handleToggleSuspend}
              className={`admin-btn admin-btn--sm ${
                isSuspended ? "admin-btn--ghost" : "admin-btn--danger"
              }`}
            >
              {suspendPending
                ? "Updating…"
                : isSuspended
                ? "Reactivate account"
                : "Suspend account"}
            </button>
          </div>

          {/* Permanent Delete row */}
          <div className="admin-danger-zone__row">
            <div className="admin-danger-zone__info">
              <div className="admin-danger-zone__label">Delete Account Permanently</div>
              <div className="admin-danger-zone__desc">
                Permanently delete this user, their profile, memberships, and all site permissions.
              </div>
            </div>
            <button
              type="button"
              disabled={deletePending}
              onClick={handleDeleteUser}
              className="admin-btn admin-btn--sm admin-btn--danger"
            >
              {deletePending ? "Deleting…" : "Delete account"}
            </button>
          </div>
        </div>
      )}

      {/* Site Permissions Section Heading */}
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", margin: "1.5rem 0 0.75rem" }}>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--admin-navy, #21293b)", margin: 0 }}>
          Site Access & Permissions
        </h2>
        <span style={{ fontSize: "0.82rem", color: "var(--admin-muted, #64748b)" }}>
          {user.memberships.length} {user.memberships.length === 1 ? "site assigned" : "sites assigned"}
        </span>
      </div>

      {/* No memberships hint */}
      {user.memberships.length === 0 && !user.profile.is_super_admin && (
        <div className="admin-empty" style={{ marginBottom: "1.5rem" }}>
          <p className="admin-empty__title">No site memberships</p>
          <p className="admin-empty__message">
            This account does not have access to any site yet. Use the panel below to assign them.
          </p>
        </div>
      )}

      {/* Batch preset bar — shown when user belongs to 2+ sites */}
      {user.memberships.length > 1 && (
        <div className="admin-batch-bar">
          <div className="admin-batch-bar__info">
            <div className="admin-batch-bar__title">
              ⚡ Batch Role Preset — All Assigned Sites
            </div>
            <div className="admin-batch-bar__subtitle">
              Apply the same role preset across all {user.memberships.length} assigned sites (
              {user.memberships
                .map((m) => {
                  const s = sites.find((site) => site.id === m.site_id);
                  return s?.code.toUpperCase() ?? m.site_id.slice(0, 4);
                })
                .join(", ")}
              ) in one click.
            </div>
          </div>
          <div className="admin-batch-bar__controls">
            <select
              id="batch-preset"
              className="admin-select admin-select--sm admin-select--auto"
              value={batchPreset}
              onChange={(e) => setBatchPreset(e.target.value)}
              aria-label="Select batch preset"
            >
              <option value="site_editor">Site Editor</option>
              <option value="site_admin">Site Admin</option>
              <option value="submissions_viewer">Submissions Viewer</option>
            </select>
            <button
              type="button"
              disabled={batchPending}
              onClick={handleApplyBatchPreset}
              className="admin-btn admin-btn--ghost admin-btn--sm"
            >
              {batchPending ? "Applying…" : "Apply to all sites"}
            </button>
          </div>
        </div>
      )}

      {/* Per-site permission accordions */}
      {user.memberships.map((membership) => {
        const site = sites.find((s) => s.id === membership.site_id);
        const siteName = site?.name ?? membership.site_id;
        const siteKey = membership.site_id;
        const sitePerms = permsBySite[siteKey] ?? new Set<Permission>();

        return (
          <details
            key={membership.id}
            className="admin-perm-accordion"
            open
          >
            <summary>
              <span className="admin-perm-accordion__title">
                {siteName}
                {membership.is_site_admin && (
                  <span className="admin-badge admin-badge--blue admin-badge--xs">
                    Site Admin
                  </span>
                )}
                {site?.code && (
                  <span className="admin-badge admin-badge--xs" style={{ opacity: 0.65 }}>
                    {site.code.toUpperCase()}
                  </span>
                )}
              </span>
              <span className="admin-perm-accordion__chevron" aria-hidden="true">
                ▾
              </span>
            </summary>

            <div className="admin-perm-accordion__body">
              {/* Role preset quick-apply */}
              <div className="admin-perm-accordion__preset-row">
                <label className="admin-form__label" style={{ marginBottom: 0, whiteSpace: "nowrap" }}>
                  Role preset:
                </label>
                <select
                  className="admin-select admin-select--sm admin-select--auto"
                  onChange={(e) => applyPreset(siteKey, e.target.value)}
                  defaultValue=""
                  aria-label="Apply role preset"
                >
                  <option value="">— Choose a preset to apply —</option>
                  <option value="site_admin">Site Admin (Full access + manage users)</option>
                  <option value="site_editor">Site Editor (Standard content access)</option>
                  <option value="submissions_viewer">Submissions Viewer (Inquiries only)</option>
                </select>
                <span className="admin-hint" style={{ fontSize: "0.78rem" }}>
                  Selecting a preset immediately updates the checkboxes below.
                </span>
              </div>

              {/* Permission checkboxes */}
              <div className="admin-perm-grid">
                {PERMISSION_GROUPS.map((group) => {
                  const allChecked = group.perms.every((p) => sitePerms.has(p));
                  return (
                    <div key={group.label} className="admin-perm-group">
                      <div className="admin-perm-group__header">
                        <span className="admin-perm-group__label">{group.label}</span>
                        <label className="admin-perm-group__select-all">
                          <input
                            type="checkbox"
                            checked={allChecked}
                            onChange={(e) =>
                              group.perms.forEach((p) =>
                                togglePerm(siteKey, p, e.target.checked)
                              )
                            }
                          />
                          All
                        </label>
                      </div>
                      {group.perms.map((perm) => (
                        <label key={perm} className="admin-perm-item">
                          <input
                            type="checkbox"
                            checked={sitePerms.has(perm)}
                            onChange={(e) =>
                              togglePerm(siteKey, perm, e.target.checked)
                            }
                          />
                          {PERMISSION_LABELS[perm]}
                        </label>
                      ))}
                    </div>
                  );
                })}
              </div>

              {/* Save / Remove row */}
              <div className="admin-perm-actions">
                <div className="admin-perm-actions__left">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleSave(siteKey)}
                    className="admin-btn admin-btn--primary admin-btn--sm"
                  >
                    {pending ? "Saving…" : "Save permissions"}
                  </button>
                  <span className="admin-hint" style={{ fontSize: "0.78rem" }}>
                    Changes apply immediately to this site.
                  </span>
                </div>
                {isSuperAdmin && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleRemoveSite(membership.site_id, siteName)}
                    className="admin-btn admin-btn--sm admin-btn--danger"
                  >
                    Remove from site
                  </button>
                )}
              </div>
            </div>
          </details>
        );
      })}

      {/* Add to new site panel */}
      {isSuperAdmin && unassignedSites.length > 0 && (
        <div className="admin-add-site">
          <h3 className="admin-add-site__title">
            <span>➕</span> Assign to additional site
          </h3>
          <p className="admin-add-site__hint">
            Add this user to a specific regional site or to all remaining unassigned sites.
          </p>
          <div className="admin-add-site__row">
            <div className="admin-add-site__field">
              <label className="admin-form__label" htmlFor="add-site">
                Site
              </label>
              <select
                id="add-site"
                className="admin-select"
                value={addingSite}
                onChange={(e) => setAddingSite(e.target.value)}
              >
                <option value="">— Choose a site —</option>
                {unassignedSites.length > 1 && (
                  <option value="all">
                    ★ All Remaining Sites ({unassignedSites.length} sites)
                  </option>
                )}
                {unassignedSites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-add-site__field">
              <label className="admin-form__label" htmlFor="add-preset">
                Initial role preset
              </label>
              <select
                id="add-preset"
                className="admin-select"
                value={addingPreset}
                onChange={(e) => setAddingPreset(e.target.value)}
              >
                <option value="site_editor">Site Editor</option>
                <option value="site_admin">Site Admin</option>
                <option value="submissions_viewer">Submissions Viewer</option>
              </select>
            </div>
            <button
              type="button"
              disabled={!addingSite || addPending}
              onClick={handleAddSite}
              className="admin-btn admin-btn--primary"
              style={{ alignSelf: "flex-end" }}
            >
              {addPending
                ? "Adding…"
                : addingSite === "all"
                ? "Add to all sites"
                : "Add to site"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export function UserEditor({
  user,
  sites,
  currentUserId,
  isSuperAdmin,
}: UserEditorProps) {
  if (!user) {
    return <CreateUserForm sites={sites} />;
  }
  return (
    <EditUserForm
      user={user}
      sites={sites}
      currentUserId={currentUserId}
      isSuperAdmin={isSuperAdmin}
    />
  );
}
