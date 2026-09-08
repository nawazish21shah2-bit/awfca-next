"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveFaqItem, softDeleteFaqItem } from "@/lib/cms/actions";
import type { FaqCategory, FaqItem } from "@/lib/cms/types";
import { AdminAlert } from "./AdminAlert";
import { RichTextEditor } from "./RichTextEditor";
import { TargetSitesSelector } from "./TargetSitesSelector";
import toast from "react-hot-toast";

export function FaqEditor({
  siteId,
  item,
  categories,
}: {
  siteId: string;
  item?: FaqItem | null;
  categories: FaqCategory[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [answerHtml, setAnswerHtml] = useState(
    item?.answer ?? ""
  );
  const [placement, setPlacement] = useState(() => {
    const existingPlacement = item?.placement ?? "page";
    const predefinedPlacements = ["page", "home"];
    return predefinedPlacements.includes(existingPlacement) ? existingPlacement : "page";
  });
  const listHref = `/admin/faqs?site=${siteId}`;

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        // Handle rich text content (HTML) from the editor
        const answerHtmlContent = answerHtml;

        // For backward compatibility, also provide plain text version
        const answer = answerHtmlContent
          .replace(/<[^>]*>/g, '')
          .trim();

        const scope = formData.get("scope");
        const targetSiteId = formData.get("target_site_id") as string;
        const resolvedSiteId = scope === "shared" ? null : (targetSiteId || siteId);

        await saveFaqItem({
          id: item?.id,
          site_id: resolvedSiteId,
          category_id: String(formData.get("category_id") ?? "") || null,
          question: String(formData.get("question") ?? ""),
          answer,
          answerHtml: answerHtmlContent, // Keep for editor interface, but won't be saved to DB
          placement: String(formData.get("placement") ?? "page"),
          status:
            formData.get("status") === "published" ? "published" : "draft",
        });
        toast.success(item ? "FAQ updated successfully" : "FAQ created successfully");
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
    if (!item) return;
    if (window.confirm("Delete this FAQ?")) {
      startTransition(async () => {
        await softDeleteFaqItem(item.id, item.site_id);
        router.push(listHref);
        router.refresh();
      });
    }
  }

  return (
    <form className="admin-form" action={onSubmit}>
      <fieldset className="admin-fieldset">
        <legend>Question</legend>
        <label>
          Question
          <input
            name="question"
            required
            defaultValue={item?.question ?? ""}
          />
        </label>
        <label>
          Answer
          <RichTextEditor
            content={answerHtml}
            onChange={setAnswerHtml}
            placeholder="Write your answer..."
            height="200px"
          />
          <input type="hidden" name="answerHtml" value={answerHtml} />
        </label>
        <div className="admin-form__row">
          <label>
            Category
            <select
              name="category_id"
              defaultValue={item?.category_id ?? ""}
            >
              <option value="">Uncategorized</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Placement
            <select
              name="placement"
              value={placement}
              onChange={(e) => setPlacement(e.target.value)}
              required
            >
              <option value="page">Page</option>
              <option value="home">Home</option>
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Publishing &amp; Target Websites</legend>
        <TargetSitesSelector initialSiteId={item?.site_id} activeDashboardSiteId={siteId} />
        <div className="admin-form__row" style={{ marginTop: "1rem" }}>
          <label>
            Status
            <select name="status" defaultValue={item?.status ?? "draft"}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>
      </fieldset>

      <div className="admin-form-actions">
        <button
          className="admin-btn admin-btn--primary"
          disabled={pending}
        >
          {pending ? "Saving…" : "Save FAQ"}
        </button>
        <Link href={listHref} className="admin-btn admin-btn--ghost">
          Cancel
        </Link>
        <span className="admin-form-actions__spacer" />
        {item ? (
          <button
            type="button"
            className="admin-btn admin-btn--danger"
            onClick={onDelete}
            disabled={pending}
          >
            Delete
          </button>
        ) : null}
      </div>
    </form>
  );
}
