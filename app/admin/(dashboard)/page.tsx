import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getStaffSession } from "@/lib/cms/auth";
import { hasPermission } from "@/lib/cms/permissions";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatusBadge } from "@/components/admin/AdminTable";

async function countForSite(
  table: string,
  siteId: string,
  extra?: { column: string; value: string },
) {
  try {
    const supabase = await createClient();
    let query = supabase
      .from(table)
      .select("id", { count: "exact", head: true })
      .or(`site_id.is.null,site_id.eq.${siteId}`)
      .is("deleted_at", null);
    if (extra) query = query.eq(extra.column, extra.value);
    const { count } = await query;
    return count ?? 0;
  } catch {
    return 0;
  }
}

async function countSubmissions(siteId: string, status?: string) {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("form_submissions")
      .select("id", { count: "exact", head: true })
      .eq("site_id", siteId)
      .is("deleted_at", null);
    if (status) query = query.eq("status", status);
    const { count } = await query;
    return count ?? 0;
  } catch {
    return 0;
  }
}

function firstName(fullName: string | null | undefined, email: string) {
  const fromName = fullName?.trim().split(/\s+/)[0];
  if (fromName) return fromName;
  return email.split("@")[0] || "there";
}

export default async function RoleBasedDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ site?: string }>;
}) {
  const session = await getStaffSession();
  const params = await searchParams;

  if (!session) {
    return (
      <div className="admin-empty">
        <p className="admin-empty__title">Session expired</p>
        <p className="admin-empty__message">Please sign in to continue.</p>
        <div className="admin-empty__action">
          <Link href="/admin/login" className="admin-btn admin-btn--primary">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  // Resolve target site: check site parameter or fallback to first available site
  const siteId =
    params.site ??
    session.sites.find((s) => s.code === "ca")?.id ??
    session.sites[0]?.id;

  if (!siteId) {
    return (
      <div className="admin-empty">
        <p className="admin-empty__title">No sites assigned</p>
        <p className="admin-empty__message">
          Your account has not been assigned to any regional site yet. Please contact an administrator.
        </p>
      </div>
    );
  }

  const site = session.sites.find((s) => s.id === siteId) ?? session.sites[0];
  const greeting = firstName(session.profile.full_name, session.user.email);

  // Evaluate permissions dynamically per site
  const isSuperAdmin = session.isSuperAdmin;
  const isSiteAdmin =
    !isSuperAdmin &&
    session.memberships.some((m) => m.is_site_admin && m.site_id === siteId);

  const canPosts = hasPermission(session, "posts.read", siteId);
  const canWritePosts = hasPermission(session, "posts.write", siteId);

  const canProjects = hasPermission(session, "programs.read", siteId);
  const canWriteProjects = hasPermission(session, "programs.write", siteId);

  const canSubmissions = hasPermission(session, "submissions.read", siteId);
  const canWriteSubmissions = hasPermission(session, "submissions.write", siteId);

  const canUsers = hasPermission(session, "users.manage");
  const canMedia = hasPermission(session, "media.read", siteId);
  const canWriteMedia = hasPermission(session, "media.write", siteId);

  const canCounters = hasPermission(session, "counters.read", siteId);
  const canWriteCounters = hasPermission(session, "counters.write", siteId);

  const canFaqs = hasPermission(session, "faqs.read", siteId);
  const canWriteFaqs = hasPermission(session, "faqs.write", siteId);

  const canReports = hasPermission(session, "reports.read", siteId);
  const canWriteReports = hasPermission(session, "reports.write", siteId);

  const canTeam = hasPermission(session, "team.read", siteId);

  const hasAnyAccess =
    isSuperAdmin ||
    isSiteAdmin ||
    canPosts ||
    canProjects ||
    canSubmissions ||
    canUsers ||
    canMedia ||
    canCounters ||
    canFaqs ||
    canReports ||
    canTeam;

  if (!hasAnyAccess) {
    return (
      <div className="admin-empty">
        <p className="admin-empty__title">No Permissions Granted</p>
        <p className="admin-empty__message">
          Your account is active, but you do not currently have access to any content modules on this site.
          Please contact an administrator to request permissions.
        </p>
      </div>
    );
  }

  // Determine role-based title & eyebrow
  let eyebrow = "Staff Workspace";
  let description = `Management workspace for ${site?.name ?? "regional portal"}.`;

  if (isSuperAdmin) {
    eyebrow = "Global Administration";
    description = "Full control across all regional sites, settings, and staff accounts.";
  } else if (isSiteAdmin) {
    eyebrow = "Site Administration";
    description = `Full administrative management for ${site?.name ?? "regional portal"}.`;
  } else if (canPosts && !canProjects && !canSubmissions) {
    eyebrow = "Editorial Dashboard";
    description = `Editorial hub for ${site?.name ?? "regional portal"}. Create, edit, and curate news articles and stories.`;
  } else if (canProjects && !canPosts && !canSubmissions) {
    eyebrow = "Projects Dashboard";
    description = `Projects and initiative management for ${site?.name ?? "regional portal"}.`;
  } else if (canSubmissions && !canPosts && !canProjects) {
    eyebrow = "Inquiries Dashboard";
    description = `Inquiries and community correspondence portal for ${site?.name ?? "regional portal"}.`;
  }

  // Header primary action
  let actionHref: string | undefined;
  let actionLabel: string | undefined;
  if (canWritePosts) {
    actionHref = `/admin/posts/new?site=${siteId}`;
    actionLabel = "New story";
  } else if (canWriteProjects) {
    actionHref = `/admin/projects/new?site=${siteId}`;
    actionLabel = "New project";
  } else if (canSubmissions) {
    actionHref = `/api/admin/submissions/export?site=${siteId}`;
    actionLabel = "Export CSV";
  } else if (canUsers) {
    actionHref = "/admin/users/new";
    actionLabel = "Create account";
  }

  // Fetch counts and recent items in parallel
  const supabase = await createClient();

  const [
    publishedPosts,
    draftPosts,
    totalPosts,
    publishedProjects,
    draftProjects,
    totalProjects,
    totalSubs,
    newSubs,
    inProgressSubs,
    usersCount,
    mediaCount,
    reportsCount,
    countersCount,
    faqsCount,
    recentPostsResult,
    recentProjectsResult,
    recentSubsResult,
  ] = await Promise.all([
    canPosts ? countForSite("posts", siteId, { column: "status", value: "published" }) : Promise.resolve(0),
    canPosts ? countForSite("posts", siteId, { column: "status", value: "draft" }) : Promise.resolve(0),
    canPosts ? countForSite("posts", siteId) : Promise.resolve(0),

    canProjects ? countForSite("programs", siteId, { column: "status", value: "published" }) : Promise.resolve(0),
    canProjects ? countForSite("programs", siteId, { column: "status", value: "draft" }) : Promise.resolve(0),
    canProjects ? countForSite("programs", siteId) : Promise.resolve(0),

    canSubmissions ? countSubmissions(siteId) : Promise.resolve(0),
    canSubmissions ? countSubmissions(siteId, "new") : Promise.resolve(0),
    canSubmissions ? countSubmissions(siteId, "in_progress") : Promise.resolve(0),

    canUsers
      ? Promise.resolve(supabase.from("profiles").select("id", { count: "exact", head: true })).then(
        (res) => res.count ?? 0,
      )
      : Promise.resolve(0),

    canMedia ? countForSite("media_assets", siteId) : Promise.resolve(0),
    canReports ? countForSite("reports", siteId) : Promise.resolve(0),
    canCounters ? countForSite("achievement_counters", siteId) : Promise.resolve(0),
    canFaqs ? countForSite("faq_items", siteId) : Promise.resolve(0),

    canPosts
      ? supabase
        .from("posts")
        .select("id, title, slug, status, published_at, created_at")
        .or(`site_id.is.null,site_id.eq.${siteId}`)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(5)
      : Promise.resolve({ data: [] }),

    canProjects
      ? supabase
        .from("programs")
        .select("id, title, slug, status, created_at")
        .or(`site_id.is.null,site_id.eq.${siteId}`)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(5)
      : Promise.resolve({ data: [] }),

    canSubmissions
      ? supabase
        .from("form_submissions")
        .select("id, type, status, first_name, last_name, email, created_at")
        .eq("site_id", siteId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(5)
      : Promise.resolve({ data: [] }),
  ]);

  const recentPosts = recentPostsResult.data ?? [];
  const recentProjects = recentProjectsResult.data ?? [];
  const recentSubs = recentSubsResult.data ?? [];

  // If Admin (Super Admin or Site Admin), render the exact original Admin Overview
  if (isSuperAdmin || isSiteAdmin) {
    const adminStats = [
      {
        label: "Posts / News",
        value: totalPosts,
        href: `/admin/posts?site=${siteId}`,
        hint: "Manage stories",
      },
      {
        label: "Projects",
        value: totalProjects,
        href: `/admin/projects?site=${siteId}`,
        hint: "Edit projects",
      },
      {
        label: "Submissions",
        value: totalSubs,
        href: `/admin/submissions?site=${siteId}`,
        hint: "All inquiries",
      },
      {
        label: "New inbox",
        value: newSubs,
        href: `/admin/submissions?site=${siteId}&status=new`,
        hint: newSubs ? "Needs attention" : "All clear",
        highlight: newSubs > 0,
      },
    ];

    const pkSiteId = session.sites.find((s) => s.code === "pk")?.id ?? siteId;

    const adminActions = [
      {
        href: `/admin/posts/new?site=${siteId}`,
        title: "New post",
        description: "Draft or publish a news story",
        primary: true,
      },
      {
        href: `/admin/projects/new?site=${siteId}`,
        title: "New project",
        description: "Add a project with gallery photos",
      },
      {
        href: `/admin/announcement?site=${pkSiteId}`,
        title: "Announcement bar",
        description: "Update the top banner on AWF Pakistan",
      },
      {
        href: `/admin/counters?site=${siteId}`,
        title: "Update counters",
        description: "Refresh impact numbers on the site",
      },
      {
        href: `/admin/media?site=${siteId}`,
        title: "Upload media",
        description: "Add images or PDFs to the library",
      },
    ];

    return (
      <>
        <AdminPageHeader
          title={`Welcome, ${greeting}`}
          description={`You’re managing ${site?.name ?? "the selected site"}. UK and Pakistan sites can be activated when those websites launch.`}
          eyebrow="Overview"
        />

        <div className="admin-card-grid">
          {adminStats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className={`admin-card admin-card--stat admin-card--link${stat.highlight ? " is-highlight" : ""}`}
            >
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <em className="admin-card__hint">{stat.hint}</em>
            </Link>
          ))}
        </div>

        <div className="admin-overview-grid">
          <section className="admin-card">
            <h2>Quick actions</h2>
            <p className="admin-card__lead">
              Common updates for staff — no developer required.
            </p>
            <div className="admin-action-grid">
              {adminActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={`admin-action-tile${action.primary ? " is-primary" : ""}`}
                >
                  <strong>{action.title}</strong>
                  <span>{action.description}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card__header">
              <h2>Recent submissions</h2>
              <Link
                href={`/admin/submissions?site=${siteId}`}
                className="admin-btn admin-btn--ghost admin-btn--sm"
              >
                View all
              </Link>
            </div>
            {!recentSubs.length ? (
              <p className="admin-card__lead admin-card__lead--flush">
                No submissions yet for this site.
              </p>
            ) : (
              <ul className="admin-recent-list">
                {recentSubs.map((row) => (
                  <li key={row.id}>
                    <Link
                      href={`/admin/submissions/${row.id}?site=${siteId}`}
                      className="admin-recent-item"
                    >
                      <div className="admin-recent-item__main">
                        <strong>
                          {row.first_name} {row.last_name}
                        </strong>
                        <span>
                          {row.type} · {row.email}
                        </span>
                      </div>
                      <div className="admin-recent-item__meta">
                        <StatusBadge status={row.status} />
                        <time dateTime={row.created_at}>
                          {new Date(row.created_at).toLocaleDateString()}
                        </time>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </>
    );
  }

  // Assemble dynamic stat cards based on permissions for non-admin staff
  const statCards: Array<{
    label: string;
    value: number;
    href: string;
    hint: string;
    highlight?: boolean;
  }> = [];

  if (canPosts) {
    statCards.push({
      label: "Published Stories",
      value: publishedPosts,
      href: `/admin/posts?site=${siteId}&status=published`,
      hint: "Live on regional site",
    });
    statCards.push({
      label: "Draft Stories",
      value: draftPosts,
      href: `/admin/posts?site=${siteId}&status=draft`,
      hint: draftPosts > 0 ? "Pending review / publishing" : "All drafts clear",
      highlight: draftPosts > 0,
    });
    statCards.push({
      label: "Total News Items",
      value: totalPosts,
      href: `/admin/posts?site=${siteId}`,
      hint: "All posts & articles",
    });
  }

  if (canProjects) {
    statCards.push({
      label: "Active Projects",
      value: publishedProjects,
      href: `/admin/projects?site=${siteId}`,
      hint: "Published & live",
    });
    statCards.push({
      label: "Draft Projects",
      value: draftProjects,
      href: `/admin/projects?site=${siteId}`,
      hint: draftProjects > 0 ? "Under development" : "None pending",
      highlight: draftProjects > 0,
    });
    statCards.push({
      label: "Total Projects",
      value: totalProjects,
      href: `/admin/projects?site=${siteId}`,
      hint: "All programs for site",
    });
  }

  if (canSubmissions) {
    statCards.push({
      label: "All Inquiries",
      value: totalSubs,
      href: `/admin/submissions?site=${siteId}`,
      hint: "All submissions received",
    });
    statCards.push({
      label: "New / Unread",
      value: newSubs,
      href: `/admin/submissions?site=${siteId}&status=new`,
      hint: newSubs > 0 ? "Requires review" : "All clear",
      highlight: newSubs > 0,
    });
    if (!canPosts && !canProjects) {
      statCards.push({
        label: "In Progress",
        value: inProgressSubs,
        href: `/admin/submissions?site=${siteId}&status=in_progress`,
        hint: "Follow-ups underway",
      });
    }
  }

  if (canUsers) {
    statCards.push({
      label: "Staff Accounts",
      value: usersCount,
      href: "/admin/users",
      hint: "Manage roles & access",
    });
  }

  if (canMedia) {
    statCards.push({
      label: "Media Assets",
      value: mediaCount,
      href: `/admin/media?site=${siteId}`,
      hint: "Images & PDF downloads",
    });
  }

  if (canReports && statCards.length < 8) {
    statCards.push({
      label: "Reports",
      value: reportsCount,
      href: `/admin/reports?site=${siteId}`,
      hint: "Annual & impact reports",
    });
  }

  if (canCounters && statCards.length < 8) {
    statCards.push({
      label: "Counters",
      value: countersCount,
      href: `/admin/counters?site=${siteId}`,
      hint: "Impact statistics",
    });
  }

  if (canFaqs && statCards.length < 8) {
    statCards.push({
      label: "FAQs",
      value: faqsCount,
      href: `/admin/faqs?site=${siteId}`,
      hint: "Q&A items",
    });
  }

  // Assemble dynamic quick actions strictly filtered by write permissions
  const quickActions: Array<{
    href: string;
    title: string;
    description: string;
    primary?: boolean;
  }> = [];

  if (canWritePosts) {
    quickActions.push({
      href: `/admin/posts/new?site=${siteId}`,
      title: "✍️ Write News Story",
      description: "Draft an article or press release for publication",
      primary: true,
    });
  }

  if (canWriteProjects) {
    quickActions.push({
      href: `/admin/projects/new?site=${siteId}`,
      title: "📁 New Project",
      description: "Add a project with gallery photos and details",
      primary: !canWritePosts,
    });
  }

  if (canUsers) {
    quickActions.push({
      href: "/admin/users",
      title: "👥 Manage Users",
      description: "Configure staff roles, access, and permissions",
    });
  }

  if (canSubmissions) {
    quickActions.push({
      href: `/admin/submissions?site=${siteId}`,
      title: canWriteSubmissions ? "📥 Manage Inquiries" : "📥 View Inquiries",
      description: canWriteSubmissions
        ? "Review, update status, and respond to inquiries"
        : "Review contact & volunteer submissions",
    });
  }

  if (canWritePosts || canWriteProjects || canWriteCounters) {
    const pkSiteId = session.sites.find((s) => s.code === "pk")?.id ?? siteId;
    quickActions.push({
      href: `/admin/announcement?site=${pkSiteId}`,
      title: "📢 Announcement Bar",
      description: "Update the top banner on AWF Pakistan",
    });
  }

  if (canWriteCounters) {
    quickActions.push({
      href: `/admin/counters?site=${siteId}`,
      title: "🔢 Update Counters",
      description: "Refresh impact numbers on the site",
    });
  }

  if (canWriteMedia) {
    quickActions.push({
      href: `/admin/media?site=${siteId}`,
      title: "🖼️ Media Library",
      description: "Upload graphics, photos, and document downloads",
    });
  }

  if (canWriteFaqs) {
    quickActions.push({
      href: `/admin/faqs?site=${siteId}`,
      title: "❓ Edit FAQs",
      description: "Update community questions and answers",
    });
  }

  if (canWriteReports) {
    quickActions.push({
      href: `/admin/reports?site=${siteId}`,
      title: "📄 Manage Reports",
      description: "Publish annual and impact reports",
    });
  }

  return (
    <>
      <AdminPageHeader
        title={`Welcome, ${greeting}`}
        description={description}
        eyebrow={eyebrow}
        actionHref={actionHref}
        actionLabel={actionLabel}
      />

      {/* Dynamic Statistics Grid */}
      {statCards.length > 0 && (
        <div className="admin-card-grid">
          {statCards.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className={`admin-card admin-card--stat admin-card--link${stat.highlight ? " is-highlight" : ""
                }`}
            >
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
              <em className="admin-card__hint">{stat.hint}</em>
            </Link>
          ))}
        </div>
      )}

      {/* Main Grid: Quick Actions + Recent Content */}
      <div className="admin-overview-grid">
        {quickActions.length > 0 && (
          <section className="admin-card">
            <h2>Quick Actions</h2>
            <p className="admin-card__lead">
              Direct tools for managing site content and operations.
            </p>
            <div className="admin-action-grid">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className={`admin-action-tile${action.primary ? " is-primary" : ""}`}
                >
                  <strong>{action.title}</strong>
                  <span>{action.description}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recent Posts Section */}
        {canPosts && (
          <section className="admin-card">
            <div className="admin-card__header">
              <h2>Recent Articles &amp; Stories</h2>
              <Link
                href={`/admin/posts?site=${siteId}`}
                className="admin-btn admin-btn--ghost admin-btn--sm"
              >
                View all
              </Link>
            </div>
            {!recentPosts.length ? (
              <p className="admin-card__lead admin-card__lead--flush">
                No articles created yet for this site.
              </p>
            ) : (
              <ul className="admin-recent-list">
                {recentPosts.map((post) => (
                  <li key={post.id}>
                    <Link
                      href={canWritePosts ? `/admin/posts/${post.id}?site=${siteId}` : `/admin/posts?site=${siteId}`}
                      className="admin-recent-item"
                    >
                      <div className="admin-recent-item__main">
                        <strong>{post.title}</strong>
                        <span>/{post.slug}</span>
                      </div>
                      <div className="admin-recent-item__meta">
                        <StatusBadge status={post.status} />
                        <time dateTime={post.created_at}>
                          {new Date(post.created_at).toLocaleDateString()}
                        </time>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Recent Projects Section */}
        {canProjects && (
          <section className="admin-card">
            <div className="admin-card__header">
              <h2>Recent Projects</h2>
              <Link
                href={`/admin/projects?site=${siteId}`}
                className="admin-btn admin-btn--ghost admin-btn--sm"
              >
                View all
              </Link>
            </div>
            {!recentProjects.length ? (
              <p className="admin-card__lead admin-card__lead--flush">
                No projects created yet for this site.
              </p>
            ) : (
              <ul className="admin-recent-list">
                {recentProjects.map((proj) => (
                  <li key={proj.id}>
                    <Link
                      href={canWriteProjects ? `/admin/projects/${proj.id}?site=${siteId}` : `/admin/projects?site=${siteId}`}
                      className="admin-recent-item"
                    >
                      <div className="admin-recent-item__main">
                        <strong>{proj.title}</strong>
                        <span>/{proj.slug}</span>
                      </div>
                      <div className="admin-recent-item__meta">
                        <StatusBadge status={proj.status} />
                        <time dateTime={proj.created_at}>
                          {new Date(proj.created_at).toLocaleDateString()}
                        </time>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Recent Submissions Section */}
        {canSubmissions && (
          <section className="admin-card">
            <div className="admin-card__header">
              <h2>Recent Community Inquiries</h2>
              <Link
                href={`/admin/submissions?site=${siteId}`}
                className="admin-btn admin-btn--ghost admin-btn--sm"
              >
                View all
              </Link>
            </div>
            {!recentSubs.length ? (
              <p className="admin-card__lead admin-card__lead--flush">
                No submissions received yet for this site.
              </p>
            ) : (
              <ul className="admin-recent-list">
                {recentSubs.map((row) => (
                  <li key={row.id}>
                    <Link
                      href={`/admin/submissions/${row.id}?site=${siteId}`}
                      className="admin-recent-item"
                    >
                      <div className="admin-recent-item__main">
                        <strong>
                          {row.first_name} {row.last_name}
                        </strong>
                        <span>
                          {row.type} · {row.email}
                        </span>
                      </div>
                      <div className="admin-recent-item__meta">
                        <StatusBadge status={row.status} />
                        <time dateTime={row.created_at}>
                          {new Date(row.created_at).toLocaleDateString()}
                        </time>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </>
  );
}
