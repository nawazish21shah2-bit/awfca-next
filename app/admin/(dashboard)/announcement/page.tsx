import Link from "next/link";
import { getStaffSession } from "@/lib/cms/auth";
import { hasPermission } from "@/lib/cms/permissions";
import { normalizeAnnouncementSettings } from "@/lib/cms/announcement";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { AnnouncementEditor } from "@/components/admin/AnnouncementEditor";

export const dynamic = "force-dynamic";

export default async function AnnouncementAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  if (!session) {
    return (
      <AdminAccessDenied
        title="Session Required"
        message="Please sign in to manage the announcement bar."
      />
    );
  }

  const sp = await searchParams;

  // The announcement top bar lives on the AWF Pakistan website.
  // Prefer Pakistan site if the user has access to it (unless another site with an announcement is explicitly chosen, though PK is primary).
  const pkSite = session.sites.find((s) => s.code === "pk");
  const requestedSite = sp.site
    ? session.sites.find((s) => s.id === sp.site)
    : undefined;

  // Default to Pakistan site when user is on Canada (default) or didn't pass a non-CA site
  const targetSite =
    (requestedSite && requestedSite.code !== "ca" ? requestedSite : undefined) ??
    pkSite ??
    requestedSite ??
    session.sites[0];

  if (!targetSite) {
    return (
      <AdminAccessDenied
        title="No Site Access"
        message="Your account is not assigned to any site."
      />
    );
  }

  const isSiteAdmin = session.memberships.some(
    (m) => m.is_site_admin && m.site_id === targetSite.id,
  );
  const canEdit =
    session.isSuperAdmin ||
    isSiteAdmin ||
    hasPermission(session, "posts.write", targetSite.id) ||
    hasPermission(session, "programs.write", targetSite.id) ||
    hasPermission(session, "counters.write", targetSite.id);

  if (!canEdit) {
    return (
      <AdminAccessDenied
        title="Access Restricted"
        message="You do not have permission to edit the announcement bar."
        returnHref={`/admin?site=${targetSite.id}`}
        returnLabel="Back to Dashboard"
      />
    );
  }

  let siteRecord = targetSite;
  if (isServiceConfigured()) {
    const service = createServiceClient();
    const { data } = await service
      .from("sites")
      .select("*")
      .eq("id", targetSite.id)
      .maybeSingle();
    if (data) {
      siteRecord = data;
    }
  }

  const initialAnnouncement = normalizeAnnouncementSettings(siteRecord.settings);

  return (
    <>
      <AdminPageHeader
        eyebrow="Pakistan Top Bar"
        title="Announcement Bar"
        description={`Control the live announcement banner displayed at the top of ${siteRecord.name}. Updates appear immediately on the Pakistan website.`}
        backHref={`/admin?site=${targetSite.id}`}
        backLabel="Overview"
      />

      {session.sites.length > 1 && pkSite && targetSite.id !== pkSite.id ? (
        <div
          className="admin-card"
          style={{
            marginBottom: "1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <span>
            You are currently viewing <strong>{siteRecord.name}</strong>. The live
            announcement top bar is currently enabled on AWF Pakistan.
          </span>
          <Link
            href={`/admin/announcement?site=${pkSite.id}`}
            className="admin-btn admin-btn--primary admin-btn--sm"
          >
            Switch to Pakistan
          </Link>
        </div>
      ) : null}

      <AnnouncementEditor
        siteId={siteRecord.id}
        siteName={siteRecord.name}
        siteHostname={siteRecord.hostname}
        initialAnnouncement={initialAnnouncement}
      />
    </>
  );
}
