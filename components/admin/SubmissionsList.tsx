"use client";

import { useState, useTransition, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { softDeleteSubmission, updateSubmission } from "@/lib/cms/actions";
import type { FormSubmission, SubmissionStatus } from "@/lib/cms/types";

interface SubmissionsListProps {
  submissions: FormSubmission[];
  siteId: string;
}

export function SubmissionsList({ submissions, siteId }: SubmissionsListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return submissions;
    const q = searchQuery.toLowerCase().trim();
    return submissions.filter((row) => {
      const fullName = `${row.first_name} ${row.last_name}`.toLowerCase();
      const email = (row.email || "").toLowerCase();
      const phone = (row.phone || "").toLowerCase();
      const message = (row.message || "").toLowerCase();
      const location = `${row.city || ""} ${row.country || ""}`.toLowerCase();
      const skills = (row.skills || "").toLowerCase();
      const roles = (row.preferred_roles || "").toLowerCase();
      const status = (row.status || "").toLowerCase();

      return (
        fullName.includes(q) ||
        email.includes(q) ||
        phone.includes(q) ||
        message.includes(q) ||
        location.includes(q) ||
        skills.includes(q) ||
        roles.includes(q) ||
        status.includes(q)
      );
    });
  }, [submissions, searchQuery]);

  function handleDelete(id: string) {
    if (window.confirm("Delete this submission? This action cannot be undone.")) {
      setDeletingId(id);
      startTransition(async () => {
        try {
          await softDeleteSubmission(id, siteId);
          router.refresh();
        } catch (error) {
          console.error("Failed to delete submission:", error);
          alert("Failed to delete submission. Please try again.");
        } finally {
          setDeletingId(null);
        }
      });
    }
  }

  function handleStatusChange(id: string, newStatus: SubmissionStatus) {
    setUpdatingId(id);
    startTransition(async () => {
      try {
        await updateSubmission({
          id,
          site_id: siteId,
          status: newStatus,
        });
        router.refresh();
      } catch (error) {
        console.error("Failed to update status:", error);
        alert("Failed to update status. Please try again.");
      } finally {
        setUpdatingId(null);
      }
    });
  }

  function renderStatusBadge(status: SubmissionStatus) {
    switch (status) {
      case "new":
        return (
          <span className="admin-badge admin-badge--new">
            <span className="admin-unread-dot" aria-hidden="true" />
            New (Unread)
          </span>
        );
      case "read":
        return <span className="admin-badge admin-badge--read">Read</span>;
      case "in_progress":
        return <span className="admin-badge admin-badge--in_progress">In progress</span>;
      case "resolved":
        return <span className="admin-badge admin-badge--resolved">Resolved</span>;
      case "spam":
        return <span className="admin-badge admin-badge--spam">Spam</span>;
      case "archived":
        return <span className="admin-badge admin-badge--archived">Archived</span>;
      default:
        return <span className="admin-badge">{status}</span>;
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Search and Counts toolbar */}
      <div className="admin-filters" style={{ marginBottom: 0 }}>
        <input
          type="search"
          placeholder="Search by name, email, phone, message..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ minWidth: "260px" }}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="admin-btn admin-btn--ghost admin-btn--sm"
          >
            Clear
          </button>
        )}
        <div className="admin-filters__spacer" />
        <span style={{ fontSize: "0.82rem", color: "var(--admin-muted, #64748b)" }}>
          Showing <strong>{filtered.length}</strong> of {submissions.length} inquiries
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-empty">
          <p className="admin-empty__title">No matching submissions</p>
          <p className="admin-empty__message">
            No inquiries match &ldquo;{searchQuery}&rdquo;.
          </p>
          <div className="admin-empty__action">
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="admin-btn admin-btn--ghost"
            >
              Reset search
            </button>
          </div>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Type</th>
                <th>Sender</th>
                <th>Contact</th>
                <th>Message / Details</th>
                <th>Status</th>
                <th className="admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const isUpdating = updatingId === row.id && pending;
                const isDeleting = deletingId === row.id && pending;
                const dateObj = new Date(row.created_at);
                const dateStr = dateObj.toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                const timeStr = dateObj.toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit",
                });

                const summaryText =
                  row.message ||
                  (row.preferred_roles ? `Roles: ${row.preferred_roles}` : "") ||
                  (row.skills ? `Skills: ${row.skills}` : "") ||
                  "—";

                const locationStr = [row.city, row.country].filter(Boolean).join(", ");

                return (
                  <tr key={row.id} style={{ opacity: isDeleting ? 0.5 : 1 }}>
                    {/* When Column */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <div>{dateStr}</div>
                      <span className="admin-table__sub">{timeStr}</span>
                    </td>

                    {/* Type Column */}
                    <td>
                      <span className={`admin-badge admin-badge--${row.type}`}>
                        {row.type}
                      </span>
                    </td>

                    {/* Sender Column */}
                    <td>
                      <div className="admin-sub-name">
                        {row.first_name} {row.last_name}
                      </div>
                      {locationStr && (
                        <div className="admin-sub-location">
                          📍 {locationStr}
                        </div>
                      )}
                    </td>

                    {/* Contact Column (Email & Phone) */}
                    <td>
                      <div className="admin-sub-contact">
                        <a
                          href={`mailto:${row.email}`}
                          className="admin-sub-link"
                          title={`Email ${row.email}`}
                        >
                          ✉ {row.email}
                        </a>
                        {row.phone ? (
                          <a
                            href={`tel:${row.phone}`}
                            className="admin-sub-link admin-sub-phone"
                            title={`Call ${row.phone}`}
                          >
                            📞 {row.phone}
                          </a>
                        ) : (
                          <span className="admin-sub-phone">—</span>
                        )}
                      </div>
                    </td>

                    {/* Message / Details Snippet Column */}
                    <td>
                      <div
                        className="admin-sub-preview"
                        title={summaryText}
                      >
                        {summaryText}
                      </div>
                    </td>

                    {/* Status Column with Inline Selector */}
                    <td>
                      <div className="admin-sub-status-cell">
                        {renderStatusBadge(row.status)}
                        <select
                          className="admin-table-status-select"
                          value={row.status}
                          disabled={isUpdating}
                          onChange={(e) =>
                            handleStatusChange(row.id, e.target.value as SubmissionStatus)
                          }
                          aria-label={`Change status for submission from ${row.first_name} ${row.last_name}`}
                        >
                          <option value="new">New (Unread)</option>
                          <option value="read">Read</option>
                          <option value="in_progress">In progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="spam">Spam</option>
                          <option value="archived">Archived</option>
                        </select>
                        {isUpdating && (
                          <span style={{ fontSize: "0.72rem", color: "var(--admin-muted, #64748b)" }}>
                            Saving…
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Actions Column */}
                    <td className="admin-table__actions">
                      <div style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center" }}>
                        <Link
                          href={`/admin/submissions/${row.id}?site=${siteId}`}
                          className="admin-btn admin-btn--ghost admin-btn--sm"
                        >
                          Open
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(row.id)}
                          disabled={(pending && deletingId === row.id) || isUpdating}
                          className="admin-btn admin-btn--sm admin-btn--danger"
                          style={{
                            backgroundColor: "#fee2e2",
                            color: "#dc2626",
                            border: "1px solid #fecaca",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#fecaca";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#fee2e2";
                          }}
                        >
                          {isDeleting ? "Deleting…" : "Delete"}
                        </button>
                      </div>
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
