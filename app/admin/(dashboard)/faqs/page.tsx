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

type Category = {
  id: string;
  label: string;
};

export default async function FaqsPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("faqs.read"))) {
    return (
      <AdminAccessDenied
        title="Access Restricted"
        message="You do not have permission to view FAQs."
      />
    );
  }

  const sp = await searchParams;
  const siteId =
    sp.site ??
    session?.sites.find((s) => s.code === "ca")?.id ??
    session?.sites[0]?.id;

  const supabase = await createClient();
  const { data: faqData } = siteId
    ? await supabase
      .from("faq_items")
      .select("id,question,placement,status,site_id,category_id")
      .is("deleted_at", null)
      .order("sort_order")
    : { data: [] };

  const { data: categoryData } = siteId
    ? await supabase
      .from("faq_categories")
      .select("id,label")
      .is("deleted_at", null)
      .order("sort_order")
    : { data: [] };

  const categoryMap = new Map((categoryData ?? []).map((c: Category) => [c.id, c.label]));

  const rows = (faqData ?? []);
  const canWrite = session.isSuperAdmin || session.permissions?.includes("faqs.write");
  const createHref = canWrite && siteId ? `/admin/faqs/new?site=${siteId}` : undefined;

  return (
    <>
      <AdminPageHeader
        title="FAQs"
        description="Manage frequently asked questions."
        actionHref={createHref}
        actionLabel="New FAQ"
        count={rows.length}
      />
      {!rows.length ? (
        <EmptyState
          title="No FAQs yet"
          message="Add common questions to help visitors find answers quickly."
          actionHref={createHref}
          actionLabel="New FAQ"
        />
      ) : (
        <AdminTable
          headers={["Question", "Category", "Placement", "Scope", "Status", ""]}
        >
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="admin-table__title">{row.question}</td>
              <td>{row.category_id ? categoryMap.get(row.category_id) || 'Uncategorized' : 'Uncategorized'}</td>
              <td>
                <span className={`admin-badge ${row.placement === 'home' ? 'admin-badge--info' : 'admin-badge--success'}`}>
                  {row.placement === 'home' ? 'Home' : 'Page'}
                </span>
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
                    href={`/admin/faqs/${row.id}?site=${siteId}`}
                  >
                    Edit
                  </Link>
                )}
                <a
                  className="admin-btn admin-btn--ghost admin-btn--sm"
                  href={row.placement === "home" ? "/" : "/faqs"}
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
