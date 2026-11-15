"use client";

import { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toggleUserSuspension } from "@/lib/cms/user-actions";
import type { Profile, SiteMembership, RolePermission } from "@/lib/cms/types";

type UserRow = {
  profile: Profile;
  memberships: SiteMembership[];
  permissions: RolePermission[];
};

interface UsersListProps {
  users: UserRow[];
  currentUserId: string;
  isSuperAdmin: boolean;
}

function getInitials(name: string | null, email: string): string {
  if (name) {
    return name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

type RoleInfo = { label: string; variant: string };

function deriveRole(profile: Profile, memberships: SiteMembership[]): RoleInfo {
  if (profile.is_super_admin) return { label: "Super Admin", variant: "purple" };
  const hasSiteAdmin = memberships.some((m) => m.is_site_admin);
  if (hasSiteAdmin) return { label: "Site Admin", variant: "blue" };
  if (memberships.length > 0) return { label: "Site Editor", variant: "green" };
  return { label: "No Sites", variant: "yellow" };
}

export function UsersList({ users, currentUserId, isSuperAdmin }: UsersListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [actionUserId, setActionUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");

  function handleToggleSuspend(userId: string, name: string | null, willSuspend: boolean) {
    const displayName = name ?? "this user";
    const promptMessage = willSuspend
      ? `Suspend ${displayName}? They will immediately be logged out and prevented from signing in.`
      : `Reactivate ${displayName}? Their account will be restored and allowed to log in.`;

    if (!window.confirm(promptMessage)) return;

    setActionUserId(userId);
    startTransition(async () => {
      try {
        const result = await toggleUserSuspension(userId, willSuspend);
        if ("error" in result) {
          alert(`Failed to update user status: ${result.error}`);
        } else {
          router.refresh();
        }
      } catch (err) {
        console.error(err);
        alert("Failed to update status. Please try again.");
      } finally {
        setActionUserId(null);
      }
    });
  }

  // Filter users based on search query and role/status filter
  const filteredUsers = useMemo(() => {
    return users.filter(({ profile, memberships }) => {
      const { label: roleLabel } = deriveRole(profile, memberships);

      if (filterType !== "all") {
        if (filterType === "active" && profile.is_suspended) return false;
        if (filterType === "suspended" && !profile.is_suspended) return false;
        if (filterType === "super_admin" && !profile.is_super_admin) return false;
        if (filterType === "site_admin" && (profile.is_super_admin || !memberships.some((m) => m.is_site_admin))) return false;
        if (filterType === "site_editor" && (profile.is_super_admin || memberships.some((m) => m.is_site_admin) || memberships.length === 0)) return false;
        if (filterType === "no_sites" && (profile.is_super_admin || memberships.length > 0)) return false;
      }

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      const matchName = profile.full_name?.toLowerCase().includes(q);
      const matchEmail = profile.email.toLowerCase().includes(q);
      const matchRole = roleLabel.toLowerCase().includes(q);
      const matchStatus = (profile.is_suspended ? "suspended" : "active").includes(q);
      const matchSites = memberships.some((m) =>
        m.site?.name.toLowerCase().includes(q) || m.site?.code.toLowerCase().includes(q)
      );

      return Boolean(matchName || matchEmail || matchRole || matchStatus || matchSites);
    });
  }, [users, searchQuery, filterType]);

  if (!users.length) {
    return (
      <div className="admin-empty">
        <p className="admin-empty__title">No users yet</p>
        <p className="admin-empty__message">
          Create the first staff account to get started.
        </p>
        <div className="admin-empty__action">
          <Link href="/admin/users/new" className="admin-btn admin-btn--primary">
            Create account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Search & Filter Bar */}
      <div className="admin-filters">
        <input
          type="search"
          placeholder="Search by name, email, or site…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ minWidth: "240px" }}
          aria-label="Filter users"
        />

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          aria-label="Filter by role or status"
        >
          <option value="all">All Accounts ({users.length})</option>
          <option value="active">Active Only</option>
          <option value="suspended">Suspended Only</option>
          <option value="super_admin">Super Admins</option>
          <option value="site_admin">Site Admins</option>
          <option value="site_editor">Site Editors</option>
          <option value="no_sites">No Sites Assigned</option>
        </select>

        {(searchQuery || filterType !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setFilterType("all");
            }}
            className="admin-btn admin-btn--ghost admin-btn--sm"
          >
            Clear filters
          </button>
        )}

        <div className="admin-filters__spacer" />

        <span style={{ fontSize: "0.82rem", color: "var(--admin-muted, #64748b)" }}>
          Showing <strong>{filteredUsers.length}</strong> of {users.length} accounts
        </span>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="admin-empty">
          <p className="admin-empty__title">No matching users</p>
          <p className="admin-empty__message">
            No accounts matched &ldquo;{searchQuery}&rdquo;. Try adjusting your search query or filters.
          </p>
          <div className="admin-empty__action">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setFilterType("all");
              }}
              className="admin-btn admin-btn--ghost"
            >
              Reset filters
            </button>
          </div>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name / Email</th>
                <th>Sites</th>
                <th>Role</th>
                <th>Status</th>
                <th className="admin-table__actions"></th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(({ profile, memberships }) => {
                const { label: roleLabel, variant: roleVariant } = deriveRole(
                  profile,
                  memberships
                );
                const isSelf = profile.id === currentUserId;
                const isOperating = actionUserId === profile.id && pending;
                const isSuspended = Boolean(profile.is_suspended);

                return (
                  <tr key={profile.id} style={{ opacity: isSuspended ? 0.75 : 1 }}>
                    {/* Name / Email */}
                    <td>
                      <div className="admin-user-cell">
                        <div
                          className="admin-user-avatar"
                          style={
                            isSuspended
                              ? { background: "var(--admin-muted, #64748b)", boxShadow: "none" }
                              : undefined
                          }
                          aria-hidden="true"
                        >
                          {getInitials(profile.full_name, profile.email)}
                        </div>
                        <div>
                          <div className="admin-user-name">
                            {profile.full_name ?? "—"}
                            {isSelf && (
                              <span className="admin-badge admin-badge--blue admin-badge--xs">
                                You
                              </span>
                            )}
                          </div>
                          <div className="admin-user-email">{profile.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Sites */}
                    <td>
                      <div className="admin-sites-cell">
                        {profile.is_super_admin ? (
                          <span className="admin-badge admin-badge--purple">
                            ★ All Sites
                          </span>
                        ) : memberships.length === 0 ? (
                          <span className="admin-sites-none">None</span>
                        ) : (
                          memberships.map((m) => (
                            <span
                              key={m.id}
                              className="admin-badge admin-badge--blue admin-badge--xs"
                              title={m.site?.name}
                            >
                              {m.site?.code
                                ? m.site.code.toUpperCase()
                                : m.site_id.slice(0, 6)}
                              {m.is_site_admin && " ★"}
                            </span>
                          ))
                        )}
                      </div>
                    </td>

                    {/* Role */}
                    <td>
                      <span className={`admin-badge admin-badge--${roleVariant}`}>
                        {roleLabel}
                      </span>
                    </td>

                    {/* Status */}
                    <td>
                      {isSuspended ? (
                        <span className="admin-badge admin-badge--red">Suspended</span>
                      ) : (
                        <span className="admin-badge admin-badge--green">Active</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="admin-table__actions">
                      <Link
                        href={`/admin/users/${profile.id}`}
                        className="admin-btn admin-btn--ghost admin-btn--sm"
                      >
                        Edit
                      </Link>
                      {isSuperAdmin && !isSelf && (
                        <button
                          type="button"
                          disabled={isOperating}
                          onClick={() =>
                            handleToggleSuspend(
                              profile.id,
                              profile.full_name,
                              !isSuspended
                            )
                          }
                          className={`admin-btn admin-btn--sm ${
                            isSuspended ? "admin-btn--ghost" : "admin-btn--danger"
                          }`}
                        >
                          {isOperating
                            ? "Updating…"
                            : isSuspended
                            ? "Reactivate"
                            : "Suspend"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
