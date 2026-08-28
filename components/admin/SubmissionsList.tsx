"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { softDeleteSubmission } from "@/lib/cms/actions";
import type { FormSubmission } from "@/lib/cms/types";

interface SubmissionsListProps {
  submissions: FormSubmission[];
  siteId: string;
}

export function SubmissionsList({ submissions, siteId }: SubmissionsListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>When</th>
          <th>Type</th>
          <th>Name</th>
          <th>Email</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {submissions.map((row) => (
          <tr key={row.id}>
            <td>{new Date(row.created_at).toLocaleString()}</td>
            <td className="admin-table__title">{row.type}</td>
            <td>
              {row.first_name} {row.last_name}
            </td>
            <td>{row.email}</td>
            <td>
              <span className={`admin-badge admin-badge--${row.status}`}>
                {row.status}
              </span>
            </td>
            <td className="admin-table__actions">
              <Link
                href={`/admin/submissions/${row.id}?site=${siteId}`}
                className="admin-btn admin-btn--ghost admin-btn--sm"
              >
                Open
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(row.id)}
                disabled={pending && deletingId === row.id}
                className="admin-btn admin-btn--sm admin-btn--danger"
                style={{
                  backgroundColor: '#fee2e2',
                  color: '#dc2626',
                  border: '1px solid #fecaca'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#fecaca';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#fee2e2';
                }}
              >
                {pending && deletingId === row.id ? "Deleting..." : "Delete"}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
