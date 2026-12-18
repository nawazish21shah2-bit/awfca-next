import { describe, expect, it } from "vitest";
import { resolveWithOverrides, slugify } from "../resolve";
import { contactSchema, rateLimit, volunteerSchema } from "../forms";
import { assertSiteAccess } from "../access";
import type { StaffSession } from "../types";

describe("resolveWithOverrides", () => {
  it("prefers site overrides over shared rows", () => {
    const rows = [
      {
        id: "shared-1",
        site_id: null,
        override_of_id: null,
        status: "published",
        sort_order: 1,
        deleted_at: null,
      },
      {
        id: "override-1",
        site_id: "site-ca",
        override_of_id: "shared-1",
        status: "published",
        sort_order: 1,
        deleted_at: null,
      },
      {
        id: "site-only",
        site_id: "site-ca",
        override_of_id: null,
        status: "published",
        sort_order: 2,
        deleted_at: null,
      },
      {
        id: "other-site",
        site_id: "site-uk",
        override_of_id: null,
        status: "published",
        sort_order: 3,
        deleted_at: null,
      },
      {
        id: "draft",
        site_id: null,
        override_of_id: null,
        status: "draft",
        sort_order: 0,
        deleted_at: null,
      },
    ];

    const resolved = resolveWithOverrides(rows, "site-ca");
    expect(resolved.map((r) => r.id)).toEqual(["override-1", "site-only"]);
  });
});

describe("slugify", () => {
  it("normalizes titles", () => {
    expect(slugify("Hello World's Impact!")).toBe("hello-worlds-impact");
  });
});

describe("form validation", () => {
  it("accepts valid contact payloads", () => {
    const result = contactSchema.safeParse({
      firstName: "Aisha",
      lastName: "Khan",
      email: "aisha@example.com",
      phone: "4165550100",
      message: "Hello",
      website: "",
      consent: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects honeypot-filled volunteer without blocking schema when empty", () => {
    const result = volunteerSchema.safeParse({
      firstName: "Ali",
      lastName: "Raza",
      email: "ali@example.com",
      consent: true,
      website: "",
    });
    expect(result.success).toBe(true);
  });

  it("requires consent", () => {
    const result = contactSchema.safeParse({
      firstName: "A",
      lastName: "B",
      email: "a@b.com",
      consent: false,
    });
    expect(result.success).toBe(false);
  });
});

describe("rateLimit", () => {
  it("blocks after limit", () => {
    const key = `test-${Math.random()}`;
    for (let i = 0; i < 8; i++) {
      expect(rateLimit(key, 8, 60_000).ok).toBe(true);
    }
    expect(rateLimit(key, 8, 60_000).ok).toBe(false);
  });
});

describe("assertSiteAccess", () => {
  const base: StaffSession = {
    user: { id: "u1", email: "editor@awfca.ca" },
    profile: {
      id: "u1",
      email: "editor@awfca.ca",
      full_name: "Editor",
      is_super_admin: false,
      created_at: "",
      updated_at: "",
    },
    memberships: [],
    sites: [
      {
        id: "site-ca",
        code: "ca",
        name: "Canada",
        country_code: "CA",
        hostname: "localhost",
        locale: "en",
        is_active: true,
        settings: {},
        created_at: "",
        updated_at: "",
      },
    ],
    isSuperAdmin: false,
    permissions: [],
  };

  it("allows assigned site only", () => {
    expect(assertSiteAccess(base, "site-ca")).toBe(true);
    expect(assertSiteAccess(base, "site-uk")).toBe(false);
  });

  it("allows super admin everywhere", () => {
    const admin = { ...base, isSuperAdmin: true };
    expect(assertSiteAccess(admin, "site-uk")).toBe(true);
  });
});

describe("Role and Permission Access Controls", () => {
  const editorSession: StaffSession = {
    user: { id: "u-editor", email: "editor@awfca.ca" },
    profile: {
      id: "u-editor",
      email: "editor@awfca.ca",
      full_name: "News Editor",
      is_super_admin: false,
      created_at: "",
      updated_at: "",
    },
    memberships: [
      {
        id: "m-1",
        user_id: "u-editor",
        site_id: "site-ca",
        role: "site_editor",
        is_site_admin: false,
        created_at: "",
      },
    ],
    sites: [
      {
        id: "site-ca",
        code: "ca",
        name: "Canada",
        country_code: "CA",
        hostname: "localhost",
        locale: "en",
        is_active: true,
        settings: {},
        created_at: "",
        updated_at: "",
      },
    ],
    isSuperAdmin: false,
    permissions: ["posts.read", "posts.write", "media.read"],
  };

  const adminSession: StaffSession = {
    ...editorSession,
    user: { id: "u-admin", email: "admin@awfca.ca" },
    profile: {
      ...editorSession.profile,
      id: "u-admin",
      is_super_admin: true,
    },
    isSuperAdmin: true,
    permissions: ["users.manage"],
  };

  it("grants permitted actions to editor", async () => {
    const { hasPermission } = await import("../permissions");
    expect(hasPermission(editorSession, "posts.read")).toBe(true);
    expect(hasPermission(editorSession, "posts.write")).toBe(true);
    expect(hasPermission(editorSession, "media.read")).toBe(true);
  });

  it("denies unassigned permissions to editor", async () => {
    const { hasPermission, canManageUsers } = await import("../permissions");
    expect(hasPermission(editorSession, "users.manage")).toBe(false);
    expect(hasPermission(editorSession, "submissions.read")).toBe(false);
    expect(canManageUsers(editorSession)).toBe(false);
  });

  it("grants all permissions to super admin", async () => {
    const { hasPermission, canManageUsers } = await import("../permissions");
    expect(hasPermission(adminSession, "posts.write")).toBe(true);
    expect(hasPermission(adminSession, "users.manage")).toBe(true);
    expect(hasPermission(adminSession, "submissions.write")).toBe(true);
    expect(canManageUsers(adminSession)).toBe(true);
  });

  it("enforces site-scoped permissions correctly", async () => {
    const { hasPermission } = await import("../permissions");
    const multiSiteSession: StaffSession = {
      user: { id: "u-multi", email: "staff@awfca.ca" },
      profile: {
        id: "u-multi",
        email: "staff@awfca.ca",
        full_name: "Multi-site Staff",
        is_super_admin: false,
        created_at: "",
        updated_at: "",
      },
      memberships: [],
      sites: [],
      isSuperAdmin: false,
      permissions: ["posts.write", "submissions.read"],
      rolePermissions: [
        { site_id: "site-ca", permission: "posts.write" },
        { site_id: "site-pk", permission: "submissions.read" },
      ],
    };

    // Allowed on Canada
    expect(hasPermission(multiSiteSession, "posts.write", "site-ca")).toBe(true);
    // Denied on Pakistan
    expect(hasPermission(multiSiteSession, "posts.write", "site-pk")).toBe(false);

    // Submissions: allowed on Pakistan, denied on Canada
    expect(hasPermission(multiSiteSession, "submissions.read", "site-pk")).toBe(true);
    expect(hasPermission(multiSiteSession, "submissions.read", "site-ca")).toBe(false);

    // Super admin passes on both sites
    expect(hasPermission(adminSession, "posts.write", "site-pk")).toBe(true);
  });
});

describe("announcement settings helpers", () => {
  it("falls back to default PK announcement when settings are empty", async () => {
    const { normalizeAnnouncementSettings, DEFAULT_PK_ANNOUNCEMENT } = await import(
      "../announcement"
    );
    expect(normalizeAnnouncementSettings({})).toEqual(DEFAULT_PK_ANNOUNCEMENT);
    expect(normalizeAnnouncementSettings(null)).toEqual(DEFAULT_PK_ANNOUNCEMENT);
  });

  it("normalizes partial announcement settings safely", async () => {
    const { normalizeAnnouncementSettings } = await import("../announcement");
    const result = normalizeAnnouncementSettings({
      announcement: {
        enabled: false,
        badge: " Ramadan 2026 ",
        message: " Support Ramadan food packs ",
        action_href: "/projects",
        dismissible: false,
      },
    });
    expect(result.enabled).toBe(false);
    expect(result.badge).toBe("Ramadan 2026");
    expect(result.message).toBe("Support Ramadan food packs");
    expect(result.action_href).toBe("/projects");
    expect(result.dismissible).toBe(false);
  });

  it("sanitizes valid hrefs and rejects unsafe schemes", async () => {
    const { sanitizeAnnouncementHref } = await import("../announcement");
    expect(sanitizeAnnouncementHref("/donate")).toBe("/donate");
    expect(sanitizeAnnouncementHref("https://arrahmanwelfare.org/donate")).toBe(
      "https://arrahmanwelfare.org/donate",
    );
    expect(sanitizeAnnouncementHref("")).toBe("/donate");
    expect(() => sanitizeAnnouncementHref("javascript:alert(1)")).toThrow();
    expect(() => sanitizeAnnouncementHref("//evil.com")).toThrow();
  });
});
