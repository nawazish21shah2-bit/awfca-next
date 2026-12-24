"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { HeartHandshake, Megaphone, RotateCcw, Save, X } from "lucide-react";
import toast from "react-hot-toast";
import { saveSiteAnnouncement } from "@/lib/cms/actions";
import { DEFAULT_PK_ANNOUNCEMENT } from "@/lib/cms/announcement";
import type { AnnouncementSettings } from "@/lib/cms/types";

const QUICK_LINKS = [
  { label: "Donate Page", href: "/donate" },
  { label: "Our Projects", href: "/projects" },
  { label: "News & Updates", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function AnnouncementEditor({
  siteId,
  siteName,
  siteHostname,
  initialAnnouncement,
}: {
  siteId: string;
  siteName: string;
  siteHostname: string;
  initialAnnouncement: AnnouncementSettings;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [previewLocale, setPreviewLocale] = useState<"en" | "ur">("en");

  const [enabled, setEnabled] = useState(initialAnnouncement.enabled);
  const [dismissible, setDismissible] = useState(
    initialAnnouncement.dismissible,
  );
  const [badge, setBadge] = useState(initialAnnouncement.badge);
  const [badgeUr, setBadgeUr] = useState(initialAnnouncement.badge_ur);
  const [message, setMessage] = useState(initialAnnouncement.message);
  const [messageUr, setMessageUr] = useState(initialAnnouncement.message_ur);
  const [actionLabel, setActionLabel] = useState(
    initialAnnouncement.action_label,
  );
  const [actionLabelUr, setActionLabelUr] = useState(
    initialAnnouncement.action_label_ur,
  );
  const [actionHref, setActionHref] = useState(initialAnnouncement.action_href);
  const [lastUpdated, setLastUpdated] = useState(
    initialAnnouncement.updated_at,
  );

  function handleResetDefault() {
    setEnabled(DEFAULT_PK_ANNOUNCEMENT.enabled);
    setDismissible(DEFAULT_PK_ANNOUNCEMENT.dismissible);
    setBadge(DEFAULT_PK_ANNOUNCEMENT.badge);
    setBadgeUr(DEFAULT_PK_ANNOUNCEMENT.badge_ur);
    setMessage(DEFAULT_PK_ANNOUNCEMENT.message);
    setMessageUr(DEFAULT_PK_ANNOUNCEMENT.message_ur);
    setActionLabel(DEFAULT_PK_ANNOUNCEMENT.action_label);
    setActionLabelUr(DEFAULT_PK_ANNOUNCEMENT.action_label_ur);
    setActionHref(DEFAULT_PK_ANNOUNCEMENT.action_href);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const saved = await saveSiteAnnouncement({
          site_id: siteId,
          enabled,
          badge,
          badge_ur: badgeUr,
          message,
          message_ur: messageUr,
          action_label: actionLabel,
          action_label_ur: actionLabelUr,
          action_href: actionHref,
          dismissible,
        });
        setLastUpdated(saved.updated_at);
        toast.success(
          `Announcement bar updated for ${siteName}! Changes are now live.`,
        );
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to save");
      }
    });
  }

  const previewBadge =
    previewLocale === "ur" ? badgeUr || badge : badge;
  const previewMessage =
    previewLocale === "ur" ? messageUr || message : message;
  const previewAction =
    previewLocale === "ur"
      ? actionLabelUr || actionLabel
      : actionLabel;

  return (
    <div style={{ display: "grid", gap: "1.25rem", maxWidth: 920 }}>
      {/* Target & Live Preview Card */}
      <section className="admin-card">
        <div className="admin-card__header" style={{ flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <Megaphone size={18} style={{ color: "var(--admin-accent)" }} />
            <div>
              <h2 style={{ margin: 0 }}>Live Top Bar Preview</h2>
              <span style={{ fontSize: "0.8rem" }}>
                Target: <strong>{siteName}</strong> ({siteHostname})
                {lastUpdated
                  ? ` · Last updated ${new Date(lastUpdated).toLocaleString()}`
                  : ""}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.4rem" }}>
            <button
              type="button"
              className={`admin-btn admin-btn--sm ${
                previewLocale === "en" ? "admin-btn--primary" : "admin-btn--ghost"
              }`}
              onClick={() => setPreviewLocale("en")}
            >
              English (LTR)
            </button>
            <button
              type="button"
              className={`admin-btn admin-btn--sm ${
                previewLocale === "ur" ? "admin-btn--primary" : "admin-btn--ghost"
              }`}
              onClick={() => setPreviewLocale("ur")}
            >
              Urdu (RTL)
            </button>
          </div>
        </div>

        {enabled ? (
          <div
            dir={previewLocale === "ur" ? "rtl" : "ltr"}
            style={{
              background: "#132920",
              color: "#ffffff",
              borderRadius: "0.6rem",
              padding: "0.65rem 1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              fontSize: "0.85rem",
            }}
          >
            <div
              style={{
                flex: 1,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                textAlign: "center",
              }}
            >
              {previewBadge ? (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                    background: "#c8963e",
                    color: "#ffffff",
                    padding: "0.15rem 0.55rem",
                    borderRadius: "999px",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  <HeartHandshake size={13} />
                  <span>{previewBadge}</span>
                </span>
              ) : null}
              <span style={{ color: "rgba(255,255,255,0.92)", fontWeight: 500 }}>
                {previewMessage || "Your announcement message will appear here…"}
              </span>
              {previewAction ? (
                <span
                  style={{
                    color: "#fca5a5",
                    fontWeight: 700,
                    textDecoration: "underline",
                    textUnderlineOffset: "3px",
                    fontSize: "0.8rem",
                  }}
                >
                  {previewAction} {previewLocale === "ur" ? "←" : "→"}
                </span>
              ) : null}
            </div>
            {dismissible ? (
              <span
                aria-hidden="true"
                style={{ color: "rgba(255,255,255,0.7)", display: "inline-flex" }}
              >
                <X size={16} />
              </span>
            ) : null}
          </div>
        ) : (
          <div
            style={{
              padding: "0.85rem 1rem",
              borderRadius: "0.6rem",
              border: "1px dashed var(--admin-border-strong)",
              background: "#f8fafc",
              color: "var(--admin-muted)",
              fontSize: "0.88rem",
              textAlign: "center",
            }}
          >
            Announcement bar is currently <strong>hidden</strong> on {siteName}.
          </div>
        )}
      </section>

      {/* Form */}
      <form className="admin-form admin-form--wide" onSubmit={onSubmit}>
        <fieldset className="admin-fieldset">
          <legend>Visibility &amp; Behavior</legend>
          <div className="admin-form__row">
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.65rem",
                cursor: "pointer",
                padding: "0.65rem 0.85rem",
                borderRadius: "0.5rem",
                border: "1px solid var(--admin-border)",
                background: enabled ? "#f0fdf4" : "#f8fafc",
              }}
            >
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              <span>
                <strong style={{ display: "block", fontSize: "0.9rem" }}>
                  Show announcement bar
                </strong>
                <span
                  style={{
                    fontWeight: 400,
                    fontSize: "0.8rem",
                    color: "var(--admin-muted)",
                  }}
                >
                  Toggle off to hide the top bar across the entire website.
                </span>
              </span>
            </label>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.65rem",
                cursor: "pointer",
                padding: "0.65rem 0.85rem",
                borderRadius: "0.5rem",
                border: "1px solid var(--admin-border)",
                background: "#f8fafc",
              }}
            >
              <input
                type="checkbox"
                checked={dismissible}
                onChange={(e) => setDismissible(e.target.checked)}
                style={{ width: 18, height: 18 }}
              />
              <span>
                <strong style={{ display: "block", fontSize: "0.9rem" }}>
                  Allow visitors to dismiss
                </strong>
                <span
                  style={{
                    fontWeight: 400,
                    fontSize: "0.8rem",
                    color: "var(--admin-muted)",
                  }}
                >
                  Show the close (×) button on the right of the top bar.
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <fieldset className="admin-fieldset">
          <legend>English Announcement</legend>
          <div className="admin-form__row">
            <label>
              <span>Badge label</span>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                maxLength={60}
                placeholder="e.g. Winter Relief"
              />
            </label>
            <label>
              <span>Action button text</span>
              <input
                type="text"
                value={actionLabel}
                onChange={(e) => setActionLabel(e.target.value)}
                maxLength={60}
                placeholder="e.g. Donate Today"
              />
            </label>
          </div>

          <label>
            <span>
              Message <span className="admin-required">*</span>
            </span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={300}
              rows={2}
              required={enabled}
              placeholder="Urgent Appeal: Support winter food packages and emergency medical relief across Pakistan districts."
              style={{ minHeight: 74 }}
            />
          </label>
        </fieldset>

        <fieldset className="admin-fieldset">
          <legend>Urdu Announcement (Optional)</legend>
          <div className="admin-form__row">
            <label>
              <span>Badge label (Urdu)</span>
              <input
                type="text"
                dir="rtl"
                value={badgeUr}
                onChange={(e) => setBadgeUr(e.target.value)}
                maxLength={80}
                placeholder="موسمِ سرما ریلیف"
              />
            </label>
            <label>
              <span>Action button text (Urdu)</span>
              <input
                type="text"
                dir="rtl"
                value={actionLabelUr}
                onChange={(e) => setActionLabelUr(e.target.value)}
                maxLength={80}
                placeholder="ابھی عطیہ دیں"
              />
            </label>
          </div>

          <label>
            <span>Message (Urdu) — falls back to English if left blank</span>
            <textarea
              dir="rtl"
              value={messageUr}
              onChange={(e) => setMessageUr(e.target.value)}
              maxLength={400}
              rows={2}
              placeholder="ہنگامی اپیل: پاکستان بھر کے مستحق اضلاع میں راشن اور ہنگامی امداد کی فراہمی میں مدد کریں۔"
              style={{ minHeight: 74 }}
            />
          </label>
        </fieldset>

        <fieldset className="admin-fieldset">
          <legend>Action Link</legend>
          <label>
            <span>Destination URL or path</span>
            <input
              type="text"
              value={actionHref}
              onChange={(e) => setActionHref(e.target.value)}
              placeholder="/donate or https://..."
            />
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
            {QUICK_LINKS.map((q) => (
              <button
                key={q.href}
                type="button"
                className={`admin-btn admin-btn--ghost admin-btn--sm${
                  actionHref === q.href ? " is-active" : ""
                }`}
                onClick={() => setActionHref(q.href)}
              >
                {q.label} ({q.href})
              </button>
            ))}
          </div>
        </fieldset>

        <div className="admin-form-actions">
          <button
            type="submit"
            className="admin-btn admin-btn--primary"
            disabled={pending}
          >
            <Save size={16} style={{ marginRight: 6 }} />
            {pending ? "Saving…" : "Save & Publish Live"}
          </button>

          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={handleResetDefault}
            disabled={pending}
          >
            <RotateCcw size={15} style={{ marginRight: 6 }} />
            Reset to Default
          </button>
        </div>
      </form>
    </div>
  );
}
