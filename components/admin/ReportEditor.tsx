"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveReport, softDeleteReport, uploadProgramImages, uploadMedia } from "@/lib/cms/actions";
import type { Report } from "@/lib/cms/types";
import { AdminAlert } from "./AdminAlert";
import { RichTextEditor } from "./RichTextEditor";
import { TargetSitesSelector } from "./TargetSitesSelector";
import toast from "react-hot-toast";

export function ReportEditor({
  siteId,
  report,
}: {
  siteId: string;
  report?: Report | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [coverUrl, setCoverUrl] = useState(report?.cover_image_url ?? "");
  const [pdfUrl, setPdfUrl] = useState(report?.pdf_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [descriptionHtml, setDescriptionHtml] = useState(
    report?.descriptionHtml ?? (report?.description ?? "")
  );
  const [year, setYear] = useState(() => {
    const existingYear = report?.year ?? "";
    const predefinedYears = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018"];
    return predefinedYears.includes(existingYear) ? existingYear : "";
  });
  const [reportType, setReportType] = useState(() => {
    const existingType = report?.report_type ?? "";
    const predefinedTypes = ["Annual Report", "Impact Report", "Financial Report", "Audit Report", "Strategic Plan", "Project Report"];
    return predefinedTypes.includes(existingType) ? existingType : existingType || "";
  });
  const listHref = `/admin/reports?site=${siteId}`;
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
      if (uploaded[0]) setCoverUrl(uploaded[0].image_url);
    } catch (e) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function uploadPdf(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.set("site_id", siteId);
      fd.set("file", file);
      fd.set("alt_text", "");
      const result = await uploadMedia(fd);
      if (result?.public_url) setPdfUrl(result.public_url);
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

        await saveReport({
          id: report?.id,
          site_id: resolvedSiteId,
          year: year,
          report_type: reportType,
          title: String(formData.get("title") ?? ""),
          cover_image_url: coverUrl || null,
          pdf_url: pdfUrl || null,
          external_url: String(formData.get("external_url") ?? "") || null,
          description,
          descriptionHtml: descriptionHtmlContent,
          status:
            formData.get("status") === "published" ? "published" : "draft",
        });
        toast.success(report ? "Report updated successfully" : "Report created successfully");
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
    if (!report) return;
    if (window.confirm("Delete this report?")) {
      startTransition(async () => {
        await softDeleteReport(report.id, report.site_id);
        router.push(listHref);
        router.refresh();
      });
    }
  }

  return (
    <form className="admin-form" action={onSubmit}>
      <fieldset className="admin-fieldset">
        <legend>Report</legend>
        <label>
          Title
          <input name="title" required defaultValue={report?.title ?? ""} />
        </label>
        <div className="admin-form__row">
          <label>
            Year
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              required
            >
              <option value="">Select year</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="2020">2020</option>
              <option value="2019">2019</option>
            </select>
          </label>
          <label>
            Report type
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              required
            >
              <option value="">Select type</option>
              <option value="Annual Report">Annual Report</option>
              <option value="Impact Report">Impact Report</option>
              <option value="Financial Report">Financial Report</option>
              <option value="Audit Report">Audit Report</option>
              <option value="Strategic Plan">Strategic Plan</option>
              <option value="Project Report">Project Report</option>
            </select>
          </label>
        </div>
        <label>
          External URL
          <input
            name="external_url"
            defaultValue={report?.external_url ?? ""}
          />
        </label>
        <label>
          Description
          <RichTextEditor
            content={descriptionHtml}
            onChange={setDescriptionHtml}
            placeholder="Enter a report description..."
            height="200px"
          />
          <input type="hidden" name="descriptionHtml" value={descriptionHtml} />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Cover image</legend>
        <p className="admin-hint">
          Cover image for the report card. Upload below or paste a URL.
        </p>
        {coverUrl ? (
          <div className="admin-cover-preview">
            <Image src={coverUrl} alt="Report cover preview" width={320} height={200} />
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setCoverUrl("")}
            >
              Clear cover
            </button>
          </div>
        ) : null}
        <label className="admin-file-label">
          {uploading ? "Uploading…" : "Upload cover image"}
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
          Or cover URL
          <input
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="/images/... or https://..."
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>PDF file</legend>
        <p className="admin-hint">
          Upload a PDF report or paste a link to an existing file.
        </p>
        {pdfUrl ? (
          <div className="admin-cover-preview">
            <a href={pdfUrl} target="_blank" rel="noreferrer" className="admin-btn admin-btn--ghost admin-btn--sm">
              View PDF ↗
            </a>
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setPdfUrl("")}
            >
              Clear PDF
            </button>
          </div>
        ) : null}
        <label className="admin-file-label">
          {uploading ? "Uploading…" : "Upload PDF"}
          <input
            type="file"
            accept="application/pdf"
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void uploadPdf(file);
              e.target.value = "";
            }}
          />
        </label>
        <label>
          Or PDF URL
          <input
            value={pdfUrl}
            onChange={(e) => setPdfUrl(e.target.value)}
            placeholder="/reports/... or https://..."
          />
        </label>
      </fieldset>

      <fieldset className="admin-fieldset">
        <legend>Publishing &amp; Target Websites</legend>
        <TargetSitesSelector initialSiteId={report?.site_id} activeDashboardSiteId={siteId} />
        <div className="admin-form__row" style={{ marginTop: "1rem" }}>
          <label>
            Status
            <select name="status" defaultValue={report?.status ?? "draft"}>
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
          {pending ? "Saving…" : uploading ? "Uploading…" : "Save report"}
        </button>
        <Link href={listHref} className="admin-btn admin-btn--ghost">
          Cancel
        </Link>
        <span className="admin-form-actions__spacer" />
        {report ? (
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
