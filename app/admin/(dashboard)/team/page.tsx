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

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("team.read"))) {
    return (
      <AdminAccessDenied
        title="Access Restricted"
        message="You do not have permission to view Team members."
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
      .from("team_members")
      .select("id,name,role,slug,status,site_id")
      .or(`site_id.is.null,site_id.eq.${siteId}`)
      .is("deleted_at", null)
      .order("sort_order")
    : { data: [] };

  const rows = data ?? [];
  const canWrite = session.isSuperAdmin || session.permissions?.includes("team.write");
  const createHref = canWrite && siteId ? `/admin/team/new?site=${siteId}` : undefined;

  return (
    <>
      <AdminPageHeader
        title="Team"
        description="Manage team and leadership profiles."
        actionHref={createHref}
        actionLabel="New member"
        count={rows.length}
      />
      {!rows.length ? (
        <EmptyState
          title="No team members yet"
          message="Add leadership and staff profiles for the public About pages."
          actionHref={createHref}
          actionLabel="New member"
        />
      ) : (
        <AdminTable headers={["Name", "Role", "Scope", "Status", ""]}>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="admin-table__title">{row.name}</td>
              <td>{row.role}</td>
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
                    href={`/admin/team/${row.id}?site=${siteId}`}
                  >
                    Edit
                  </Link>
                )}
                <a
                  className="admin-btn admin-btn--ghost admin-btn--sm"
                  href={
                    (row.site_id === PK_SITE_ID || siteId === PK_SITE_ID)
                      ? `http://localhost:3001/team#${row.slug}`
                      : `/volunteers/${row.slug}`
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
