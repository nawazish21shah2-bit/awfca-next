import { getStaffSession } from "@/lib/cms/auth";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { ReportEditor } from "@/components/admin/ReportEditor";

export default async function NewReportPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  const sp = await searchParams;
  const siteId =
    sp.site ??
    session?.sites.find((s) => s.code === "ca")?.id ??
    session?.sites[0]?.id;

  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("reports.write"))) {
    return (
      <AdminAccessDenied
        title="Permission Required"
        message="You do not have permission to add reports."
        returnHref={siteId ? `/admin/reports?site=${siteId}` : "/admin"}
        returnLabel="Back to Reports"
      />
    );
  }

  if (!siteId) return <div className="admin-empty">No site selected.</div>;

  return (
    <>
      <AdminPageHeader
        title="New report"
        description="Add a report or external publication."
        eyebrow="Editor"
        backHref={`/admin/reports?site=${siteId}`}
        backLabel="Reports"
      />
      <ReportEditor siteId={siteId} />
    </>
  );
}
