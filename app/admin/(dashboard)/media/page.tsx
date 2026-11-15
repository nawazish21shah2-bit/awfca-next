import { createClient } from "@/lib/supabase/server";
import { getStaffSession } from "@/lib/cms/auth";
import { uploadMedia } from "@/lib/cms/actions";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminAccessDenied } from "@/components/admin/AdminAccessDenied";
import { AdminTable, EmptyState } from "@/components/admin/AdminTable";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  if (!session || (!session.isSuperAdmin && !session.permissions?.includes("media.read"))) {
    return (
      <AdminAccessDenied
        title="Access Restricted"
        message="You do not have permission to browse the Media Library."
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
      .from("media_assets")
      .select("id,file_name,kind,public_url,alt_text,size_bytes,site_id")
      .or(`site_id.is.null,site_id.eq.${siteId}`)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
    : { data: [] };

  const rows = data ?? [];
  const canWrite = session.isSuperAdmin || session.permissions?.includes("media.write");

  return (
    <>
      <AdminPageHeader
        title="Media"
        description="Upload images and PDFs for the selected site."
        eyebrow="Assets"
        count={rows.length}
      />
      {siteId && canWrite ? (
        <form className="admin-form" action={uploadMedia}>
          <label>
            File
            <input
              type="file"
              name="file"
              accept="image/*,application/pdf"
              required
            />
          </label>
          <div className="admin-form__row">
            <label>
              Scope / Visibility
              <select name="site_id" defaultValue="">
                <option value="">Shared (Available to both Canada &amp; Pakistan)</option>
                <option value={siteId}>This website only</option>
              </select>
            </label>
            <label>
              Alternative text
              <input name="alt_text" placeholder="Description for accessibility" />
            </label>
          </div>
          <div className="admin-form-actions">
            <button className="admin-btn admin-btn--primary">Upload</button>
          </div>
        </form>
      ) : !siteId ? (
        <EmptyState message="No site selected." />
      ) : null}
      {!rows.length ? (
        <EmptyState
          title="No media yet"
          message="Upload images or PDFs to reuse across posts, projects, and reports."
        />
      ) : (
        <AdminTable headers={["File", "Type", "Alt text", "Size", ""]}>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="admin-table__title">{row.file_name}</td>
              <td>{row.kind}</td>
              <td>{row.alt_text || "—"}</td>
              <td>{Math.ceil(row.size_bytes / 1024)} KB</td>
              <td className="admin-table__actions">
                {row.public_url ? (
                  <a
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    href={row.public_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open
                  </a>
                ) : null}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </>
  );
}
