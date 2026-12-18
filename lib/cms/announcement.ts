import type { AnnouncementSettings } from "@/lib/cms/types";

export const DEFAULT_PK_ANNOUNCEMENT: AnnouncementSettings = {
  enabled: true,
  badge: "Winter Relief",
  badge_ur: "موسمِ سرما ریلیف",
  message:
    "Urgent Appeal: Support winter food packages and emergency medical relief across Pakistan districts.",
  message_ur:
    "ہنگامی اپیل: پاکستان بھر کے مستحق اضلاع میں راشن اور ہنگامی امداد کی فراہمی میں مدد کریں۔",
  action_label: "Donate Today",
  action_label_ur: "ابھی عطیہ دیں",
  action_href: "/donate",
  dismissible: true,
};

/**
 * Validate and sanitize an announcement action href so only safe relative
 * paths or http(s) URLs are stored and rendered.
 */
export function sanitizeAnnouncementHref(raw: unknown): string {
  if (typeof raw !== "string") return "/donate";
  const trimmed = raw.trim();
  if (!trimmed) return "/donate";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  throw new Error(
    "Action link must be a relative path (e.g. /donate) or an http(s) URL.",
  );
}

/**
 * Normalize the announcement object stored in `sites.settings.announcement`.
 */
export function normalizeAnnouncementSettings(
  settings: Record<string, unknown> | null | undefined,
): AnnouncementSettings {
  const raw =
    settings && typeof settings === "object" && "announcement" in settings
      ? settings.announcement
      : null;

  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_PK_ANNOUNCEMENT };
  }

  const record = raw as Record<string, unknown>;
  let actionHref = DEFAULT_PK_ANNOUNCEMENT.action_href;
  if (typeof record.action_href === "string") {
    try {
      actionHref = sanitizeAnnouncementHref(record.action_href);
    } catch {
      actionHref = DEFAULT_PK_ANNOUNCEMENT.action_href;
    }
  }

  return {
    enabled:
      typeof record.enabled === "boolean"
        ? record.enabled
        : DEFAULT_PK_ANNOUNCEMENT.enabled,
    badge:
      typeof record.badge === "string"
        ? record.badge.trim()
        : DEFAULT_PK_ANNOUNCEMENT.badge,
    badge_ur:
      typeof record.badge_ur === "string"
        ? record.badge_ur.trim()
        : DEFAULT_PK_ANNOUNCEMENT.badge_ur,
    message:
      typeof record.message === "string"
        ? record.message.trim()
        : DEFAULT_PK_ANNOUNCEMENT.message,
    message_ur:
      typeof record.message_ur === "string"
        ? record.message_ur.trim()
        : DEFAULT_PK_ANNOUNCEMENT.message_ur,
    action_label:
      typeof record.action_label === "string"
        ? record.action_label.trim()
        : DEFAULT_PK_ANNOUNCEMENT.action_label,
    action_label_ur:
      typeof record.action_label_ur === "string"
        ? record.action_label_ur.trim()
        : DEFAULT_PK_ANNOUNCEMENT.action_label_ur,
    action_href: actionHref,
    dismissible:
      typeof record.dismissible === "boolean"
        ? record.dismissible
        : DEFAULT_PK_ANNOUNCEMENT.dismissible,
    updated_at:
      typeof record.updated_at === "string" ? record.updated_at : undefined,
  };
}
