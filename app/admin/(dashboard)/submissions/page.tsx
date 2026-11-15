import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStaffSession } from "@/lib/cms/auth";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { EmptyState } from "@/components/admin/AdminTable";
import { SubmissionsList } from "@/components/admin/SubmissionsList";
import type { FormSubmission } from "@/lib/cms/types";

export default async function SubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string; type?: string; status?: string }>;
}) {
  const session = await getStaffSession();
  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("submissions.read"))) {
    return (
      <AdminAccessDenied
        title="Access Restricted"
        message="You do not have permission to view inquiries and submissions."
      />
    );
  }

  const params = await searchParams;
  const siteId =
    params.site ??
    session?.sites.find((s) => s.code === "ca")?.id ??
    session?.sites[0]?.id;

  if (!siteId) {
    return <EmptyState message="No site selected." />;
  }

  const supabase = await createClient();
  let query = supabase
    .from("form_submissions")
    .select("*")
    .eq("site_id", siteId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(200);

  if (params.type === "contact" || params.type === "volunteer") {
    query = query.eq("type", params.type);
  }
  if (params.status) {
    query = query.eq("status", params.status);
  }

  const { data: rows } = await query;
  const list = (rows ?? []) as FormSubmission[];
  const base = `/admin/submissions?site=${siteId}`;

  const filterClass = (active: boolean) =>
    active
      ? "admin-btn admin-btn--ghost admin-btn--sm is-active"
      : "admin-btn admin-btn--ghost admin-btn--sm";

  return (
    <>
      <AdminPageHeader
        title="Form submissions"
        description="Contact and volunteer inquiries for the selected site."
        eyebrow="Inbox"
        count={list.length}
      />
      <div className="admin-filters">
        <Link
          href={base}
          className={filterClass(!params.type && !params.status)}
        >
          All
        </Link>
        <Link
          href={`${base}&type=contact`}
          className={filterClass(params.type === "contact")}
        >
          Contact
        </Link>
        <Link
          href={`${base}&type=volunteer`}
          className={filterClass(params.type === "volunteer")}
        >
          Volunteer
        </Link>
        <Link
          href={`${base}&status=new`}
          className={filterClass(params.status === "new")}
        >
          New
        </Link>
        <Link
          href={`${base}&status=read`}
          className={filterClass(params.status === "read")}
        >
          Read
        </Link>
        <Link
          href={`${base}&status=in_progress`}
          className={filterClass(params.status === "in_progress")}
        >
          In Progress
        </Link>
        <Link
          href={`${base}&status=resolved`}
          className={filterClass(params.status === "resolved")}
        >
          Resolved
        </Link>
        <Link
          href={`${base}&status=archived`}
          className={filterClass(params.status === "archived")}
        >
          Archived
        </Link>
        <span className="admin-filters__spacer" />
        <a
          href={`/api/admin/submissions/export?site=${siteId}${
            params.type ? `&type=${params.type}` : ""
          }${params.status ? `&status=${params.status}` : ""}`}
          className="admin-btn admin-btn--primary admin-btn--sm"
        >
          Export CSV
        </a>
      </div>
      {!list.length ? (
        <EmptyState
          title="No submissions"
          message="No submissions match the current filters for this site."
        />
      ) : (
        <SubmissionsList submissions={list} siteId={siteId} />
      )}
    </>
  );
}
