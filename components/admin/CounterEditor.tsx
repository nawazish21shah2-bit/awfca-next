"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveCounter, softDeleteCounter, uploadProgramImages } from "@/lib/cms/actions";
import type { AchievementCounter } from "@/lib/cms/types";
import { AdminAlert } from "./AdminAlert";
import { RichTextEditor } from "./RichTextEditor";
import { TargetSitesSelector } from "./TargetSitesSelector";
import toast from "react-hot-toast";

function clientSlugify(input: string) {
  return input
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CounterEditor({
  siteId,
  counter,
}: {
  siteId: string;
  counter?: AchievementCounter | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState(counter?.image_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [label, setLabel] = useState(counter?.label ?? "");
  const [key, setKey] = useState(counter?.key ?? "");
  const [isKeyEdited, setIsKeyEdited] = useState(false);
  const [placement, setPlacement] = useState(() => {
    const existingPlacement = counter?.placement ?? "home";
    const predefinedPlacements = ["home", "page", "hero", "core_features"];
    return predefinedPlacements.includes(existingPlacement) ? existingPlacement : "home";
  });
  const [descriptionHtml, setDescriptionHtml] = useState(
    counter?.descriptionHtml ?? (counter?.description ?? "")
  );
  const listHref = `/admin/counters?site=${siteId}`;
  const canSave = useMemo(() => !pending && !uploading, [pending, uploading]);

  async function uploadImage(files: FileList | File[]) {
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
        const descriptionHtmlContent = descriptionHtml;

        // For backward compatibility, also provide plain text version
        const description = descriptionHtmlContent
          .replace(/<[^>]*>/g, '')
          .trim() || null;

        const scope = formData.get("scope");
        const targetSiteId = formData.get("target_site_id") as string;
        const resolvedSiteId = scope === "shared" ? null : (targetSiteId || siteId);

        await saveCounter({
          id: counter?.id,
          site_id: resolvedSiteId,
          key: key || undefined,
          label: label,
          value: Number(formData.get("value") ?? 0),
          prefix: String(formData.get("prefix") ?? ""),
          suffix: String(formData.get("suffix") ?? ""),
          placement: String(formData.get("placement") ?? "home"),
          image_url: imageUrl || null,
          description,
          descriptionHtml: descriptionHtmlContent,
          status:
            formData.get("status") === "published" ? "published" : "draft",
        });
        toast.success(counter ? "Counter updated successfully" : "Counter created successfully");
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
    if (!counter) return;
    if (window.confirm("Delete this counter?")) {
      startTransition(async () => {
        await softDeleteCounter(counter.id, counter.site_id);
        router.push(listHref);
        router.refresh();
      });
    }
  }

  return (
    <form className="admin-form" action={onSubmit}>
      <fieldset className="admin-fieldset">
        <legend>Counter</legend>
        <div className="admin-form__row">
          <label>
            Label
            <input
              name="label"
              required
              value={label}
              onChange={(e) => {
                const val = e.target.value;
                setLabel(val);
                if (!isKeyEdited) {
                  setKey(val.toLowerCase().replace(/[^a-z0-9]+/g, "_"));
                }
              }}
              onBlur={() => {
                if (!isKeyEdited) {
                  setKey(clientSlugify(label).replace(/-/g, "_"));
                }
              }}
            />
          </label>
          <label>
            Key (Auto-generated)
            <input
              name="key"
              value={key}
              disabled
              placeholder="auto from label"
            />
          </label>
        </div>
        <div className="admin-form__row">
          <label>
            Value
            <input
              name="value"
              type="number"
              step="any"
              required
              defaultValue={counter?.value ?? 0}
            />
          </label>
          <label>
            Placement
            <select
              name="placement"
              value={placement}
              onChange={(e) => setPlacement(e.target.value)}
              required
            >
              <option value="home">Home</option>
              <option value="page">Page</option>
              <option value="hero">Hero</option>
              <option value="core_features">Core Features</option>
            </select>
          </label>
        </div>
        <div className="admin-form__row">
          <label>
            Prefix
            <input name="prefix" defaultValue={counter?.prefix ?? ""} />
          </label>
          <label>
            Suffix
            <input name="suffix" defaultValue={counter?.suffix ?? ""} />
          </label>
        </div>
        <label>
          Description
          <RichTextEditor
            content={descriptionHtml}
            onChange={setDescriptionHtml}
            placeholder="Enter a description..."
            height="150px"
          />
          <input type="hidden" name="descriptionHtml" value={descriptionHtml} />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Counter image</legend>
        <p className="admin-hint">
          Icon or image for this counter. Upload below or paste a URL.
        </p>
        {imageUrl ? (
          <div className="admin-cover-preview">
            <Image src={imageUrl} alt="Counter image preview" width={320} height={200} />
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
              if (files?.length) void uploadImage(files);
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
        <TargetSitesSelector initialSiteId={counter?.site_id} activeDashboardSiteId={siteId} />
        <div className="admin-form__row" style={{ marginTop: "1rem" }}>
          <label>
            Status
            <select name="status" defaultValue={counter?.status ?? "draft"}>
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
          {pending ? "Saving…" : uploading ? "Uploading…" : "Save counter"}
        </button>
        <Link href={listHref} className="admin-btn admin-btn--ghost">
          Cancel
        </Link>
        <span className="admin-form-actions__spacer" />
        {counter ? (
          <button
            type="button"
            className="admin-btn admin-btn--danger"
            onClick={onDelete}
            disabled={!canSave}
          >
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}
