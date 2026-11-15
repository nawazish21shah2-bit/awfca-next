import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStaffSession } from "@/lib/cms/auth";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import {
  AdminTable,
  EmptyState,
  ScopeBadge,
  StatusBadge,
} from "@/components/admin/AdminTable";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("reports.read"))) {
    return (
      <AdminAccessDenied
        title="Access Restricted"
        message="You do not have permission to view Reports."
      />
    );
  }

  const sp = await searchParams;
  const siteId =
    sp.site ??
    session?.sites.find((s) => s.code === "ca")?.id ??
    session?.sites[0]?.id;

  const supabase = await createClient();
  const { data } = siteId
    ? await supabase
      .from("reports")
      .select("id,title,year,report_type,status,site_id,pdf_url,external_url,cover_image_url")
      .is("deleted_at", null)
      .order("sort_order")
    : { data: [] };

  const rows = (data ?? []);
  const canWrite = session.isSuperAdmin || session.permissions?.includes("reports.write");
  const createHref = canWrite && siteId
    ? `/admin/reports/new?site=${siteId}`
    : undefined;

  return (
    <>
      <AdminPageHeader
        title="Reports"
        description="Manage annual and impact reports."
        actionHref={createHref}
        actionLabel="New report"
        count={rows.length}
      />

      {!rows.length ? (
        <EmptyState
          title="No reports yet"
          message="Upload annual and impact reports for public download."
          actionHref={createHref}
          actionLabel="New report"
        />
      ) : (
        <AdminTable
          headers={["Report", "Year", "Type", "Status", "Scope", ""]}
        >
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="admin-table__title">
                <div className="admin-table__title">{row.title}</div>
                {row.cover_image_url && (
                  <span className="admin-table__sub">Has cover image</span>
                )}
              </td>
              <td>{row.year}</td>
              <td>
                <span className="admin-badge">{row.report_type}</span>
              </td>
              <td>
                <StatusBadge status={row.status} />
              </td>
              <td>
                <ScopeBadge siteId={row.site_id} />
              </td>
              <td className="admin-table__actions">
                {canWrite && (
                  <Link
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    href={`/admin/reports/${row.id}?site=${siteId}`}
                  >
                    Edit
                  </Link>
                )}
                <a
                  className="admin-btn admin-btn--ghost admin-btn--sm"
                  href={row.pdf_url || row.external_url || "/reports"}
                  target="_blank"
                  rel="noreferrer"
                >
                  View
                </a>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </>
  );
}
