"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { savePost, softDeletePost, uploadProgramImages } from "@/lib/cms/actions";
import { AdminAlert } from "./AdminAlert";
import type { Post } from "@/lib/cms/types";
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

export function PostEditor({
  siteId,
  post,
}: {
  siteId: string;
  post?: Post | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState(post?.image_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [publishedAt, setPublishedAt] = useState(post?.published_at ?? "");
  const [bodyContent, setBodyContent] = useState(
    post?.body?.bodyHtml ?? (post?.body?.body ?? []).join("\n")
  );
  const listHref = `/admin/posts?site=${siteId}`;
  const canSave = useMemo(() => !pending && !uploading, [pending, uploading]);

  async function uploadCover(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("site_id", siteId);
      for (const f of list) fd.append("files", f);
      const uploaded = await uploadProgramImages(fd);
      if (uploaded[0]) setImageUrl(uploaded[0].image_url);
      toast.success("Image uploaded successfully");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        // Handle rich text content (HTML) from the editor
        const bodyHtml = String(formData.get("body") ?? "");

        // For backward compatibility, also provide plain text versions
        const body = bodyHtml
          .replace(/<[^>]*>/g, '')
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

        const tags = String(formData.get("tags") ?? "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

        const status = formData.get("status") === "published" ? "published" : "draft";
        const publishedAtValue = String(formData.get("published_at") ?? "") || publishedAt;

        // Auto-set published date if status is published and no date is set
        let finalPublishedAt = publishedAtValue;
        if (status === "published" && !finalPublishedAt) {
          finalPublishedAt = new Date().toISOString().split('T')[0];
        }

        const scope = formData.get("scope");
        const targetSiteId = formData.get("target_site_id") as string;
        const resolvedSiteId = scope === "shared" ? null : (targetSiteId || siteId);

        await savePost({
          id: post?.id,
          site_id: resolvedSiteId,
          title,
          slug,

          excerpt: String(formData.get("excerpt") ?? ""),
          image_url: imageUrl || null,
          published_at: finalPublishedAt || null,
          status,
          tags,
          body: {
            body,
            tags,
            // Store rich text version for future use
            bodyHtml,
          },
        });
        toast.success(post ? "Post updated successfully" : "Post created successfully");
        setTimeout(() => {
          router.push(listHref);
          router.refresh();
        }, 500);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to save post");
      }
    });
  }

  function onDelete() {
    if (!post) return;
    if (window.confirm("Delete this post?")) {
      startTransition(async () => {
        await softDeletePost(post.id, post.site_id);
        router.push(listHref);
        router.refresh();
      });
    }
  }

  return (
    <form className="admin-form" action={onSubmit}>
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
          <label>
            Published date
            <input
              type="date"
              name="published_at"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
            />
          </label>
        </div>
        <label>
          Excerpt
          <textarea name="excerpt" defaultValue={post?.excerpt ?? ""} />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Post image</legend>
        <p className="admin-hint">
          Featured image for this post. Upload below or paste a URL.
        </p>
        {imageUrl ? (
          <div className="admin-cover-preview">
            <Image src={imageUrl} alt="Blog post image preview" width={320} height={200} />
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setImageUrl("")}
            >
              Clear image
            </button>
          </div>
        ) : null}
        <label className="admin-file-label">
          {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => {
              const files = e.target.files;
              if (files?.length) void uploadCover(files);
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
        <legend>Body content</legend>
        <p className="admin-hint">
          Use the rich text editor for formatted content. For existing content, it will be converted from plain text.
        </p>
        <label>
          Body content
          <RichTextEditor
            content={bodyContent}
            onChange={setBodyContent}
            placeholder="Write your post content..."
            height="400px"
          />
          <input type="hidden" name="body" value={bodyContent} />
        </label>
        <label>
          Tags (one per line)
          <textarea
            name="tags"
            defaultValue={(post?.tags ?? []).join("\n")}
            rows={3}
            placeholder="Enter one tag per line"
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <div className="space-y-4 my-2">
          <TargetSitesSelector
            initialSiteId={post?.site_id}
            activeDashboardSiteId={siteId}
          />
        </div>
        <div className="admin-form__row">
          <label>
            Status
            <select name="status" defaultValue={post?.status ?? "draft"}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>

      </fieldset>

      <div className="admin-form-actions">
        <button
          type="submit"
          className="admin-btn admin-btn--primary"
          disabled={!canSave}
        >
          {pending ? "Saving…" : uploading ? "Uploading…" : "Save post"}
        </button>
        <Link href={listHref} className="admin-btn admin-btn--ghost">
          Cancel
        </Link>
        <span className="admin-form-actions__spacer" />
        {post ? (
          <>
            <a
              href={
                (post?.site_id === PK_SITE_ID || siteId === PK_SITE_ID)
                  ? `http://localhost:3001/blog/${slug}`
                  : `/blog/${slug}`
              }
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
