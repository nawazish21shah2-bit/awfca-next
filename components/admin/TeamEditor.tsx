"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveTeamMember, softDeleteTeamMember, uploadProgramImages } from "@/lib/cms/actions";
import type { TeamMember } from "@/lib/cms/types";
import { AdminAlert } from "./AdminAlert";
import { RichTextEditor } from "./RichTextEditor";
import { TargetSitesSelector, PK_SITE_ID } from "./TargetSitesSelector";
import toast from "react-hot-toast";

function clientSlugify(input: string) {
  return input
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function TeamEditor({
  siteId,
  member,
}: {
  siteId: string;
  member?: TeamMember | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState(member?.image_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState(member?.name ?? "");
  const [slug, setSlug] = useState(member?.slug ?? "");
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [bioHtml, setBioHtml] = useState(
    member?.bioHtml ?? (member?.bio ?? "")
  );
  const [role, setRole] = useState(() => {
    const existingRole = member?.role ?? "";
    const predefinedRoles = ["Executive Director", "Director", "Manager", "Coordinator", "Volunteer", "Board Member", "Advisor"];
    return predefinedRoles.includes(existingRole) ? existingRole : existingRole || "";
  });
  const listHref = `/admin/team?site=${siteId}`;
  const canSave = useMemo(() => !pending && !uploading, [pending, uploading]);

  async function uploadPhoto(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("site_id", siteId);
      for (const f of list) fd.append("files", f);
      const uploaded = await uploadProgramImages(fd);
      if (uploaded[0]) setImageUrl(uploaded[0].image_url);
    } catch (e) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        // Handle rich text content (HTML) from the editor
        const bioHtmlContent = bioHtml;

        // For backward compatibility, also provide plain text version
        const bio = bioHtmlContent
          .replace(/<[^>]*>/g, '')
          .trim();

        const scope = formData.get("scope");
        const targetSiteId = formData.get("target_site_id") as string;
        const resolvedSiteId = scope === "shared" ? null : (targetSiteId || siteId);

        await saveTeamMember({
          id: member?.id,
          site_id: resolvedSiteId,
          name,
          slug,
          role: role,
          bio,
          bioHtml: bioHtmlContent,
          image_url: imageUrl || null,
          status:
            formData.get("status") === "published" ? "published" : "draft",
        });
        toast.success(member ? "Team member updated successfully" : "Team member created successfully");
        setTimeout(() => {
          router.push(listHref);
          router.refresh();
        }, 500);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Save failed");
      }
    });
  }

  function onDelete() {
    if (!member) return;
    if (window.confirm("Delete this team member?")) {
      startTransition(async () => {
        await softDeleteTeamMember(member.id, member.site_id);
        router.push(listHref);
        router.refresh();
      });
    }
  }

  return (
    <form className="admin-form" action={onSubmit}>
      <fieldset className="admin-fieldset">
        <legend>Profile</legend>
        <div className="admin-form__row">
          <label>
            Name
            <input
              name="name"
              required
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (!isSlugEdited) {
                  setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                }
              }}
              onBlur={() => {
                if (!isSlugEdited) {
                  setSlug(clientSlugify(name));
                }
              }}
            />
          </label>
          <label>
            Role
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="">Select role</option>
              <option value="Executive Director">Executive Director</option>
              <option value="Director">Director</option>
              <option value="Manager">Manager</option>
              <option value="Coordinator">Coordinator</option>
              <option value="Volunteer">Volunteer</option>
              <option value="Board Member">Board Member</option>
              <option value="Advisor">Advisor</option>
            </select>
          </label>
        </div>
        <label>
          Slug
          <input
            name="slug"
            value={slug}
            onChange={(e) => {
              setIsSlugEdited(true);
              setSlug(e.target.value);
            }}
            onBlur={() => {
              const formatted = clientSlugify(slug);
              if (formatted) {
                setSlug(formatted);
              } else {
                setIsSlugEdited(false);
                setSlug(clientSlugify(name));
              }
            }}
            placeholder="auto from name"
          />
        </label>
        <label>
          Biography
          <RichTextEditor
            content={bioHtml}
            onChange={setBioHtml}
            placeholder="Write a biography..."
            height="200px"
          />
          <input type="hidden" name="bioHtml" value={bioHtml} />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Profile photo</legend>
        <p className="admin-hint">
          Team member photo. Upload below or paste a URL.
        </p>
        {imageUrl ? (
          <div className="admin-cover-preview">
            <Image src={imageUrl} alt="Team member photo preview" width={320} height={200} />
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setImageUrl("")}
            >
              Clear photo
            </button>
          </div>
        ) : null}
        <label className="admin-file-label">
          {uploading ? "Uploading…" : "Upload photo"}
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => {
              const files = e.target.files;
              if (files?.length) void uploadPhoto(files);
              e.target.value = "";
            }}
          />
        </label>
        <label>
          Or image URL
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="/images/... or https://..."
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Publishing &amp; Target Websites</legend>
        <TargetSitesSelector initialSiteId={member?.site_id} activeDashboardSiteId={siteId} />
        <div className="admin-form__row" style={{ marginTop: "1rem" }}>
          <label>
            Status
            <select name="status" defaultValue={member?.status ?? "draft"}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>
      </fieldset>

      <div className="admin-form-actions">
        <button
          className="admin-btn admin-btn--primary"
          disabled={!canSave}
        >
          {pending ? "Saving…" : uploading ? "Uploading…" : "Save member"}
        </button>
        <Link href={listHref} className="admin-btn admin-btn--ghost">
          Cancel
        </Link>
        <span className="admin-form-actions__spacer" />
        {member ? (
          <>
            {slug ? (
              <a
                href={
                  (member?.site_id === PK_SITE_ID || siteId === PK_SITE_ID)
                    ? `http://localhost:3001/team#${slug}`
                    : `/volunteers/${slug}`
                }
                target="_blank"
                rel="noreferrer"
                className="admin-btn admin-btn--ghost"
                style={{ marginRight: "1rem" }}
              >
                View on website ↗
              </a>
            ) : null}
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={onDelete}
              disabled={!canSave}
            >
              Delete
            </button>
          </>
        ) : null}
      </div>
    </form>
  );
}
