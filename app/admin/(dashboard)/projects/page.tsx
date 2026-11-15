import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStaffSession } from "@/lib/cms/auth";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { PK_SITE_ID } from "@/components/admin/TargetSitesSelector";
import {
  AdminTable,
  EmptyState,
  ScopeBadge,
  StatusBadge,
} from "@/components/admin/AdminTable";

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("programs.read"))) {
    return (
      <AdminAccessDenied
        title="Access Restricted"
        message="You do not have permission to view Projects."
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
      .from("programs")
      .select("id,title,slug,category,status,site_id")
      .or(`site_id.is.null,site_id.eq.${siteId}`)
      .is("deleted_at", null)
      .order("sort_order")
    : { data: [] };

  const rows = data ?? [];
  const canWrite = session.isSuperAdmin || session.permissions?.includes("programs.write");
  const createHref = canWrite && siteId
    ? `/admin/projects/new?site=${siteId}`
    : undefined;

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Manage site and shared projects."
        actionHref={createHref}
        actionLabel="New project"
        count={rows.length}
      />
      {!rows.length ? (
        <EmptyState
          title="No projects yet"
          message="Add a project to showcase AWFCA’s work on the public site."
          actionHref={createHref}
          actionLabel="New project"
        />
      ) : (
        <AdminTable
          headers={["Title", "Category", "Slug", "Scope", "Status", ""]}
        >
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="admin-table__title">{row.title}</td>
              <td>{row.category}</td>
              <td>
                <code>{row.slug}</code>
              </td>
              <td>
                <ScopeBadge siteId={row.site_id} />
              </td>
              <td>
                <StatusBadge status={row.status} />
              </td>
              <td className="admin-table__actions">
                {canWrite && (
                  <Link
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    href={`/admin/projects/${row.id}?site=${siteId}`}
                  >
                    Edit
                  </Link>
                )}
                <a
                  className="admin-btn admin-btn--ghost admin-btn--sm"
                  href={
                    (row.site_id === PK_SITE_ID || siteId === PK_SITE_ID)
                      ? `http://localhost:3001/projects/${row.slug}`
                      : `/projects/${row.slug}`
                  }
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
