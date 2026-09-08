"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  saveProgram,
  softDeleteProgram,
  uploadProgramImages,
} from "@/lib/cms/actions";
import type { Program, ProgramImage, ProgramBody } from "@/lib/cms/types";
import { AdminAlert } from "./AdminAlert";
import { RichTextEditor } from "./RichTextEditor";
import { TargetSitesSelector } from "./TargetSitesSelector";
import toast from "react-hot-toast";


type GalleryDraft = {
  key: string;
  image_url: string;
  media_asset_id?: string | null;
  alt_text?: string | null;
};

function toDrafts(images: ProgramImage[] | undefined): GalleryDraft[] {
  return (images ?? []).map((item, index) => ({
    key: item.id || `existing-${index}`,
    image_url: item.image_url,
    media_asset_id: item.media_asset_id,
    alt_text: item.alt_text,
  }));
}

function parseBody(body: ProgramBody | undefined): ProgramBody {
  return body ?? {};
}

function clientSlugify(input: string) {
  return input
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProgramEditor({
  siteId,
  program,
}: {
  siteId: string;
  program?: (Program & { gallery?: ProgramImage[] }) | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [coverUrl, setCoverUrl] = useState(program?.image_url ?? "");
  const [coverAssetId, setCoverAssetId] = useState<string | null>(
    program?.image_asset_id ?? null,
  );
  const [featuredUrl, setFeaturedUrl] = useState(program?.featured_image_url ?? "");
  const [featuredAssetId, setFeaturedAssetId] = useState<string | null>(
    program?.featured_image_asset_id ?? null,
  );
  const [gallery, setGallery] = useState<GalleryDraft[]>(() =>
    toDrafts(program?.gallery),
  );

  // Dynamic content state — simplified to just full content description paragraphs
  const [body, setBody] = useState<ProgramBody>(() => parseBody(program?.body as ProgramBody));
  const [fullContent, setFullContent] = useState<string[]>(body.content ?? []);
  const [fullContentHtml, setFullContentHtml] = useState(
    body.contentHtml ?? (body.content ?? []).join("\n")
  );
  const [tags, setTags] = useState<string[]>(body.tags ?? []);
  const [statusBadge, setStatusBadge] = useState<string>(body.status_badge ?? "Active Initiative");
  const [donateLink, setDonateLink] = useState<string>(program?.donate_link ?? "");

  const [title, setTitle] = useState(program?.title ?? "");
  const [slug, setSlug] = useState(program?.slug ?? "");
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [category, setCategory] = useState(() => {
    const existingCategory = program?.category ?? "";
    const predefinedCategories = ["Social Welfare", "Education", "Humanitarian Aid", "Religious Giving"];
    return predefinedCategories.includes(existingCategory) ? existingCategory : existingCategory || "";
  });

  const canSave = useMemo(() => !pending && !uploading, [pending, uploading]);

  async function uploadFiles(files: FileList | File[], uploadType: "cover" | "featured" | "gallery" = "gallery") {
    const list = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (!list.length) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("site_id", siteId);
      for (const file of list) formData.append("files", file);

      const uploaded = await uploadProgramImages(formData);
      if (uploadType === "cover" && uploaded[0]) {
        setCoverUrl(uploaded[0].image_url);
        setCoverAssetId(uploaded[0].media_asset_id);
      } else if (uploadType === "featured" && uploaded[0]) {
        setFeaturedUrl(uploaded[0].image_url);
        setFeaturedAssetId(uploaded[0].media_asset_id);
      }

      setGallery((current) => [
        ...current,
        ...uploaded.map((item, index) => ({
          key: `uploaded-${item.media_asset_id}-${index}`,
          image_url: item.image_url,
          media_asset_id: item.media_asset_id,
          alt_text: item.alt_text,
        })),
      ]);
    } catch (e) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function moveImage(index: number, direction: -1 | 1) {
    setGallery((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeImage(index: number) {
    setGallery((current) => current.filter((_, i) => i !== index));
  }

  function setAsCover(index: number) {
    const item = gallery[index];
    if (!item) return;
    setCoverUrl(item.image_url);
    setCoverAssetId(item.media_asset_id ?? null);
  }

  function setAsFeatured(index: number) {
    const item = gallery[index];
    if (!item) return;
    setFeaturedUrl(item.image_url);
    setFeaturedAssetId(item.media_asset_id ?? null);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        // Handle rich text content (HTML) from the editor
        const contentHtml = fullContentHtml;

        // For backward compatibility, also provide plain text versions
        const content = contentHtml
          .replace(/<[^>]*>/g, '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);

        const programBody: ProgramBody = {
          content,
          contentHtml,
          tags: tags.filter(tag => tag.trim()),
          status_badge: statusBadge.trim(),
        };

        const scope = formData.get("scope");
        const targetSiteId = formData.get("target_site_id") as string;
        const resolvedSiteId = scope === "shared" ? null : (targetSiteId || siteId);

        await saveProgram({
          id: program?.id,
          site_id: resolvedSiteId,
          title,
          nav_label: String(formData.get("nav_label") ?? ""),

          category: category,
          slug,
          image_url: coverUrl || null,
          image_asset_id: coverAssetId,
          featured_image_url: featuredUrl || null,
          featured_image_asset_id: featuredAssetId,
          summary: String(formData.get("summary") ?? "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          body: programBody,
          donate_link: donateLink.trim() || null,
          status: formData.get("status") === "published" ? "published" : "draft",
          gallery: gallery.map((item, index) => ({
            image_url: item.image_url,
            media_asset_id: item.media_asset_id ?? null,
            alt_text: item.alt_text ?? null,
            sort_order: index,
          })),
        });
        toast.success(program ? "Project updated successfully" : "Project created successfully");
        setTimeout(() => {
          router.push(`/admin/projects?site=${siteId}`);
          router.refresh();
        }, 500);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Save failed");
      }
    });
  }

  function onDelete() {
    if (!program) return;
    if (window.confirm("Delete this project?")) {
      startTransition(async () => {
        await softDeleteProgram(program.id, program.site_id);
        router.push(`/admin/projects?site=${siteId}`);
        router.refresh();
      });
    }
  }

  const listHref = `/admin/projects?site=${siteId}`;

  return (
    <form className="admin-form admin-form--wide" onSubmit={onSubmit}>
      <fieldset className="admin-fieldset">
        <legend>Basics</legend>
        <label>
          Title
          <input
            name="title"
            required
            value={title}
            onChange={(e) => {
              const val = e.target.value;
              setTitle(val);
              if (!isSlugEdited) {
                setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
              }
            }}
            onBlur={() => {
              if (!isSlugEdited) {
                setSlug(clientSlugify(title));
              }
            }}
          />
        </label>
        <div className="admin-form__row">
          <label>
            Navigation label
            <input
              name="nav_label"
              required
              defaultValue={program?.nav_label ?? ""}
            />
          </label>
          <label>
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select category</option>
              <option value="Social Welfare">Social Welfare & Community Support</option>
              <option value="Education">Education & Skills Training</option>
              <option value="Humanitarian Aid">Humanitarian Aid & Relief</option>
              <option value="Religious Giving">Religious Giving & Zakat</option>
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
                setSlug(clientSlugify(title));
              }
            }}
            placeholder="auto from title"
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Cover image (Page title background)</legend>
        <p className="admin-hint">
          Shown as the hero banner background at the top of the project page and on cards.
          Upload below or pick one from the gallery.
        </p>
        {coverUrl ? (
          <div className="admin-cover-preview">
            <Image src={coverUrl} alt="Cover image preview" width={320} height={200} />
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => {
                setCoverUrl("");
                setCoverAssetId(null);
              }}
            >
              Clear cover
            </button>
          </div>
        ) : null}
        <label className="admin-file-label">
          Upload cover
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(event) => {
              const files = event.target.files;
              if (files?.length) void uploadFiles(files, "cover");
              event.target.value = "";
            }}
          />
        </label>
        <label>
          Or cover URL
          <input
            value={coverUrl}
            onChange={(event) => {
              setCoverUrl(event.target.value);
              setCoverAssetId(null);
            }}
            placeholder="/images/... or https://..."
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Featured image (Detail page content)</legend>
        <p className="admin-hint">
          The main image shown in the project detail content area (left column).
          If not set, falls back to the first gallery image or the cover image.
        </p>
        {featuredUrl ? (
          <div className="admin-cover-preview">
            <Image src={featuredUrl} alt="Featured image preview" width={320} height={200} />
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => {
                setFeaturedUrl("");
                setFeaturedAssetId(null);
              }}
            >
              Clear featured image
            </button>
          </div>
        ) : null}
        <label className="admin-file-label">
          Upload featured image
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(event) => {
              const files = event.target.files;
              if (files?.length) void uploadFiles(files, "featured");
              event.target.value = "";
            }}
          />
        </label>
        <label>
          Or featured image URL
          <input
            value={featuredUrl}
            onChange={(event) => {
              setFeaturedUrl(event.target.value);
              setFeaturedAssetId(null);
            }}
            placeholder="/images/... or https://..."
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Gallery</legend>
        <p className="admin-hint">
          Extra photos for the project detail page. Upload many at once, reorder,
          then save the project once.
        </p>
        <label className="admin-file-label">
          {uploading ? "Uploading…" : "Add gallery images"}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={(event) => {
              const files = event.target.files;
              if (files?.length) void uploadFiles(files);
              event.target.value = "";
            }}
          />
        </label>

        {gallery.length ? (
          <ul className="admin-gallery-list">
            {gallery.map((item, index) => (
              <li key={item.key} className="admin-gallery-item">
                <Image src={item.image_url} alt={`Gallery image ${index + 1}`} width={120} height={90} />
                <div className="admin-gallery-item__actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    onClick={() => moveImage(index, -1)}
                    disabled={index === 0}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    onClick={() => moveImage(index, 1)}
                    disabled={index === gallery.length - 1}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    onClick={() => setAsCover(index)}
                  >
                    Use as cover
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    onClick={() => setAsFeatured(index)}
                  >
                    Use as featured
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger admin-btn--sm"
                    onClick={() => removeImage(index)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-hint">No gallery images yet.</p>
        )}
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Full Project Content</legend>
        <p className="admin-hint">
          Use the rich text editor for formatted content. For existing content, it will be converted from plain text.
        </p>
        <label>
          Content paragraphs
          <RichTextEditor
            content={fullContentHtml}
            onChange={setFullContentHtml}
            placeholder="Write your project content..."
            height="400px"
          />
          <input type="hidden" name="contentHtml" value={fullContentHtml} />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Project Display Settings</legend>
        <label>
          Status Badge
          <input
            value={statusBadge}
            onChange={(e) => setStatusBadge(e.target.value)}
            placeholder="e.g., Active Initiative, Completed, Ongoing"
          />
        </label>
        <label>
          Tags (one per line)
          <textarea
            defaultValue={tags.join('\n')}
            onChange={(e) => setTags(e.target.value.split('\n').filter(Boolean))}
            placeholder="e.g., Zakat Eligible, Direct Impact Relief, 100% Transparent"
            rows={3}
          />
        </label>
        <label>
          Donate Link
          <input
            value={donateLink}
            onChange={(e) => setDonateLink(e.target.value)}
            placeholder="https://app.irm.io/awfca.ca/..."
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Summary &amp; publishing</legend>
        <label>
          Summary (one paragraph per line)
          <textarea
            name="summary"
            defaultValue={(program?.summary ?? []).join("\n")}
            placeholder="A short summary of the project..."
            rows={3}
          />
        </label>
        <div className="space-y-4 my-2">
          <TargetSitesSelector
            initialSiteId={program?.site_id}
            activeDashboardSiteId={siteId}
          />
        </div>
        <div className="admin-form__row">
          <label>
            Status
            <select name="status" defaultValue={program?.status ?? "draft"}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>
      </fieldset>


      <div className="admin-form-actions">
        <button className="admin-btn admin-btn--primary" disabled={!canSave}>
          {pending ? "Saving…" : uploading ? "Uploading…" : "Save project"}
        </button>
        <Link href={listHref} className="admin-btn admin-btn--ghost">
          Cancel
        </Link>
        <span className="admin-form-actions__spacer" />
        {program ? (
          <>
            <a
              href={`/projects/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="admin-btn admin-btn--ghost"
              style={{ marginRight: "1rem" }}
            >
              View on website ↗
            </a>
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
