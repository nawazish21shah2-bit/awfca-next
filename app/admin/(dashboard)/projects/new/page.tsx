import { getStaffSession } from "@/lib/cms/auth";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { ProgramEditor } from "@/components/admin/ProgramEditor";

export default async function NewProgramPage({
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

  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("programs.write"))) {
    return (
      <AdminAccessDenied
        title="Permission Required"
        message="You do not have permission to create or publish projects."
        returnHref={siteId ? `/admin/projects?site=${siteId}` : "/admin"}
        returnLabel="Back to Projects"
      />
    );
  }

  if (!siteId) return <div className="admin-empty">No site selected.</div>;

  return (
    <>
      <AdminPageHeader
        title="New project"
        description="Create a draft or publish immediately."
        eyebrow="Editor"
        backHref={`/admin/projects?site=${siteId}`}
        backLabel="Projects"
      />
      <ProgramEditor siteId={siteId} />
    </>
  );
}
