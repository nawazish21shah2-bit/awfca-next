"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/admin";
import { getStaffSession, assertSiteAccess } from "@/lib/cms/auth";
import { hasPermission } from "@/lib/cms/permissions";
import { sanitizeAnnouncementHref } from "@/lib/cms/announcement";
import { slugify } from "@/lib/cms/resolve";
import type { FaqCategory, FaqItem } from "@/data/faqs";
import type { ProgramItem } from "@/data/projects";
import type { AnnouncementSettings, SubmissionStatus } from "@/lib/cms/types";

type ReportItem = {
  id: string;
  created_at: string;
  title: string;
  year: string;
};

async function requireSession() {
  const session = await getStaffSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

async function audit(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  siteId: string | null,
  metadata: Record<string, unknown> = {},
) {
  const supabase = await createClient();
  await supabase.from("audit_events").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    site_id: siteId,
    metadata,
  });
}

function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/programs");
  revalidatePath("/faqs");
  revalidatePath("/volunteers");
  revalidatePath("/reports");
  revalidatePath("/about");
}

async function makeUniqueSlug(
  table: "posts" | "programs" | "team_members",
  siteId: string | null,
  proposedSlug: string,
  excludeId?: string
): Promise<string> {
  const baseSlug = slugify(proposedSlug.trim()) || "untitled";
  let slug = baseSlug;
  let counter = 1;
  const supabase = await createClient();

  while (true) {
    let query = supabase
      .from(table)
      .select("id")
      .is("deleted_at", null);

    if (siteId === null) {
      query = query.is("site_id", null);
    } else {
      query = query.eq("site_id", siteId);
    }

    query = query.eq("slug", slug);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error || !data) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

async function makeUniqueCounterKey(
  siteId: string | null,
  proposedKey: string,
  placement: string,
  excludeId?: string
): Promise<string> {
  const baseKey = slugify(proposedKey).replace(/-/g, "_") || "counter";
  let key = baseKey;
  let counter = 1;
  const supabase = await createClient();

  while (true) {
    let query = supabase
      .from("achievement_counters")
      .select("id")
      .is("deleted_at", null);

    if (siteId === null) {
      query = query.is("site_id", null);
    } else {
      query = query.eq("site_id", siteId);
    }

    query = query.eq("key", key).eq("placement", placement);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error || !data) {
      return key;
    }

    key = `${baseKey}_${counter}`;
    counter++;
  }
}

export async function savePost(input: {
  id?: string;
  site_id: string | null;
  override_of_id?: string | null;
  slug?: string;
  title: string;
  excerpt: string;
  published_at?: string | null;
  image_url?: string | null;
  body?: Record<string, unknown>;
  tags?: string[];
  status: "draft" | "published";
  sort_order?: number;
  seo_title?: string | null;
  seo_description?: string | null;
}) {
  const session = await requireSession();
  if (!assertSiteAccess(session, input.site_id) || !hasPermission(session, "posts.write", input.site_id)) {
    throw new Error("Forbidden: missing posts.write permission");
  }

  const supabase = await createClient();
  const rawSlug = input.slug?.trim() || slugify(input.title);
  const slug = await makeUniqueSlug("posts", input.site_id, rawSlug, input.id);
  // Remove bodyHtml from body if present as it's not in the schema
  const { body, ...rest } = input;
  const dbBody = body ? { ...body, bodyHtml: undefined } : undefined;
  const payload = {
    ...rest,
    slug,
    body: dbBody,
    updated_by: session.user.id,
    created_by: session.user.id,
  };

  let id = input.id;
  if (id) {
    const { error } = await supabase.from("posts").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from("posts")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id;
  }

  await audit(session.user.id, input.id ? "update" : "create", "posts", id!, input.site_id);
  revalidatePublic();
  revalidatePath("/admin/posts");
  return { id };
}

export async function softDeletePost(id: string, siteId: string | null) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "posts.write", siteId)) {
    throw new Error("Forbidden: missing posts.write permission");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("posts")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "delete", "posts", id, siteId);
  revalidatePublic();
  revalidatePath("/admin/posts");
}

export type ProgramGalleryInput = {
  id?: string;
  image_url: string;
  media_asset_id?: string | null;
  alt_text?: string | null;
  sort_order?: number;
};

export async function saveProgram(input: {
  id?: string;
  site_id: string | null;
  override_of_id?: string | null;
  slug?: string;
  nav_label: string;
  category: string;
  title: string;
  image_url?: string | null;
  image_asset_id?: string | null;
  featured_image_url?: string | null;
  featured_image_asset_id?: string | null;
  summary: string[];
  body?: Record<string, unknown>;
  donate_link?: string | null;
  status: "draft" | "published";
  sort_order?: number;
  gallery?: ProgramGalleryInput[];
}) {
  const session = await requireSession();
  if (!assertSiteAccess(session, input.site_id) || !hasPermission(session, "programs.write", input.site_id)) {
    throw new Error("Forbidden: missing programs.write permission");
  }
  const supabase = await createClient();
  const rawSlug = input.slug?.trim() || slugify(input.title);
  const slug = await makeUniqueSlug("programs", input.site_id, rawSlug, input.id);
  const { gallery, body: inputBody, ...rest } = input;

  let existingBody: Record<string, unknown> = {};
  if (input.id) {
    const { data: existing } = await supabase
      .from("programs")
      .select("body")
      .eq("id", input.id)
      .maybeSingle();
    existingBody = (existing?.body as Record<string, unknown>) ?? {};
  }

  // Merge existing body with new body content, preserving gallery if not provided
  // Remove HTML fields that aren't in the database schema
  const cleanedInputBody = inputBody ? { ...inputBody, contentHtml: undefined, faq: undefined } : undefined;
  const mergedBody = {
    ...existingBody,
    ...cleanedInputBody,
    ...(gallery !== undefined
      ? { gallery: gallery.map((item) => item.image_url) }
      : {}),
  };

  const payload = {
    ...rest,
    slug,
    body: mergedBody,
    updated_by: session.user.id,
    created_by: session.user.id,
  };

  let id = input.id;
  if (id) {
    const { error } = await supabase.from("programs").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from("programs")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id;
  }

  if (gallery) {
    await replaceProgramGallery(id!, gallery);
  }

  await audit(session.user.id, input.id ? "update" : "create", "programs", id!, input.site_id);
  revalidatePublic();
  revalidatePath("/admin/programs");
  revalidatePath(`/programs/${slug}`);
  return { id };
}

async function replaceProgramGallery(programId: string, gallery: ProgramGalleryInput[]) {
  const supabase = await createClient();
  const { error: clearError } = await supabase
    .from("program_images")
    .delete()
    .eq("program_id", programId);

  // Ignore missing-table errors until the migration is applied.
  if (clearError && !/schema cache|does not exist|PGRST205/i.test(clearError.message)) {
    throw new Error(clearError.message);
  }
  if (clearError) return;

  if (!gallery.length) return;

  const rows = gallery.map((item, index) => ({
    program_id: programId,
    image_url: item.image_url,
    media_asset_id: item.media_asset_id ?? null,
    alt_text: item.alt_text ?? null,
    sort_order: item.sort_order ?? index,
  }));

  const { error } = await supabase.from("program_images").insert(rows);
  if (error && !/schema cache|does not exist|PGRST205/i.test(error.message)) {
    throw new Error(error.message);
  }
}

export async function softDeleteProgram(id: string, siteId: string | null) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "programs.write", siteId)) {
    throw new Error("Forbidden: missing programs.write permission");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("programs")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "delete", "programs", id, siteId);
  revalidatePublic();
  revalidatePath("/admin/programs");
}

export async function saveFaqItem(input: {
  id?: string;
  site_id: string | null;
  category_id?: string | null;
  question: string;
  answer: string;
  answerHtml?: string;
  placement?: string;
  status: "draft" | "published";
  sort_order?: number;
}) {
  const session = await requireSession();
  if (!assertSiteAccess(session, input.site_id) || !hasPermission(session, "faqs.write", input.site_id)) {
    throw new Error("Forbidden: missing faqs.write permission");
  }
  const supabase = await createClient();
  
  // Remove answerHtml from database payload (not in schema)
  // Save HTML content to answer field to preserve links and formatting
  const { answerHtml, ...dbPayload } = input;
  const payload = {
    ...dbPayload,
    answer: answerHtml || input.answer, // Use HTML if available, otherwise plain text
    updated_by: session.user.id,
  };
  
  let id = input.id;
  if (id) {
    // Update existing item
    const updatePayload = {
      ...payload,
      created_by: undefined, // Don't update created_by on edit
    };
    const { error } = await supabase.from("faq_items").update(updatePayload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    // Create new item
    const createPayload = {
      ...payload,
      created_by: session.user.id,
    };
    const { data, error } = await supabase
      .from("faq_items")
      .insert(createPayload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id;
  }
  await audit(session.user.id, input.id ? "update" : "create", "faq_items", id!, input.site_id);
  revalidatePublic();
  revalidatePath("/admin/faqs");
  return { id };
}

export async function softDeleteFaqItem(id: string, siteId: string | null) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "faqs.write", siteId)) {
    throw new Error("Forbidden: missing faqs.write permission");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("faq_items")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "delete", "faq_items", id, siteId);
  revalidatePublic();
  revalidatePath("/admin/faqs");
}

export async function seedFaqs(siteId: string) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "faqs.write", siteId)) {
    throw new Error("Forbidden: missing faqs.write permission");
  }
  
  const supabase = await createClient();
  
  // Hard delete all existing FAQ items
  const { error: deleteError } = await supabase
    .from("faq_items")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
    
  if (deleteError) {
    throw new Error(deleteError.message);
  }
  
  // Hard delete all existing FAQ categories
  const { error: deleteCatError } = await supabase
    .from("faq_categories")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000");
    
  if (deleteCatError) {
    throw new Error(deleteCatError.message);
  }
  
  // Seed from static data
  const { faqPage, faqs: staticFaqs } = await import("@/data/faqs");
  
  // Seed categories
  const categoryPayloads = faqPage.categories.map((c: FaqCategory, i: number) => ({
    site_id: siteId,
    code: c.id,
    label: c.label,
    sort_order: i,
    status: "published" as const,
  }));
  
  if (categoryPayloads.length > 0) {
    const { error: catInsertError } = await supabase
      .from("faq_categories")
      .insert(categoryPayloads);
    
    if (catInsertError) {
      throw new Error(catInsertError.message);
    }
  }
  
  // Get the newly created category IDs
  const { data: newCategories } = await supabase
    .from("faq_categories")
    .select("id, code")
    .eq("site_id", siteId);
    
  const categoryMap = new Map((newCategories ?? []).map((c: { code: string; id: string }) => [c.code, c.id]));
  
  // Seed page FAQs
  const pageItems = faqPage.categories.flatMap((c: FaqCategory, ci: number) =>
    c.items.map((item: FaqItem, ii: number) => ({
      site_id: siteId,
      category_id: categoryMap.get(c.id) || null,
      question: item.question,
      answer: item.answer,
      placement: "page",
      status: "published" as const,
      sort_order: ci * 100 + ii,
    }))
  );
  
  // Seed home FAQs
  const homeItems = staticFaqs.map((item: FaqItem, i: number) => ({
    site_id: siteId,
    category_id: null,
    question: item.question,
    answer: item.answer,
    placement: "home",
    status: "published" as const,
    sort_order: i,
  }));
  
  const allFaqs = [...pageItems, ...homeItems];
  
  if (allFaqs.length > 0) {
    const { error: faqInsertError } = await supabase
      .from("faq_items")
      .insert(allFaqs);
    
    if (faqInsertError) {
      throw new Error(faqInsertError.message);
    }
  }
  
  revalidatePublic();
  revalidatePath("/admin/faqs");
  revalidatePath("/faqs");
  
  return { 
    success: true, 
    message: `Seeded ${categoryPayloads.length} categories and ${allFaqs.length} FAQs` 
  };
}

export async function seedProgramDonationLinks(siteId: string) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "programs.write", siteId)) {
    throw new Error("Forbidden: missing programs.write permission");
  }
  
  const supabase = await createClient();
  
  // Get existing programs
  const { data: existingPrograms } = await supabase
    .from("programs")
    .select("id, slug")
    .is("deleted_at", null);
    
  if (!existingPrograms || existingPrograms.length === 0) {
    return { success: false, message: "No programs found to update" };
  }
  
  // Get static programs data
  const { programsPage } = await import("@/data/projects");
  const programMap = new Map(programsPage.items.map((p: ProgramItem) => [p.slug, p.donateLink]));
  
  let updatedCount = 0;
  
  // Update each program with its donation link
  for (const program of existingPrograms) {
    const donateLink = programMap.get(program.slug);
    if (donateLink) {
      const { error } = await supabase
        .from("programs")
        .update({ donate_link: donateLink })
        .eq("id", program.id);
      
      if (!error) {
        updatedCount++;
      }
    }
  }
  
  revalidatePublic();
  revalidatePath("/admin/programs");
  revalidatePath("/programs");
  
  return { 
    success: true, 
    message: `Updated donation links for ${updatedCount} programs` 
  };
}

export async function saveTeamMember(input: {
  id?: string;
  site_id: string | null;
  slug?: string;
  name: string;
  role: string;
  bio: string;
  bioHtml?: string;
  image_url?: string | null;
  status: "draft" | "published";
  sort_order?: number;
}) {
  const session = await requireSession();
  if (!assertSiteAccess(session, input.site_id) || !hasPermission(session, "team.write", input.site_id)) {
    throw new Error("Forbidden: missing team.write permission");
  }
  const supabase = await createClient();
  const rawSlug = input.slug?.trim() || slugify(input.name);
  const slug = await makeUniqueSlug("team_members", input.site_id, rawSlug, input.id);
  // Remove bioHtml from database payload as it's not in the schema
  const { bioHtml: _bioHtml, ...dbPayload } = input;
  const payload = {
    ...dbPayload,
    slug,
    updated_by: session.user.id,
    created_by: session.user.id,
  };
  let id = input.id;
  if (id) {
    const { error } = await supabase.from("team_members").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from("team_members")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id;
  }
  await audit(session.user.id, input.id ? "update" : "create", "team_members", id!, input.site_id);
  revalidatePublic();
  revalidatePath("/admin/team");
  return { id };
}

export async function softDeleteTeamMember(id: string, siteId: string | null) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "team.write", siteId)) {
    throw new Error("Forbidden: missing team.write permission");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("team_members")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "delete", "team_members", id, siteId);
  revalidatePublic();
  revalidatePath("/admin/team");
}

export async function saveReport(input: {
  id?: string;
  site_id: string | null;
  year: string;
  report_type: string;
  title: string;
  cover_image_url?: string | null;
  pdf_url?: string | null;
  external_url?: string | null;
  description?: string | null;
  descriptionHtml?: string;
  status: "draft" | "published";
  sort_order?: number;
}) {
  const session = await requireSession();
  if (!assertSiteAccess(session, input.site_id) || !hasPermission(session, "reports.write", input.site_id)) {
    throw new Error("Forbidden: missing reports.write permission");
  }
  const supabase = await createClient();
  
  // Remove descriptionHtml from database payload as it's not in the schema
  const { descriptionHtml: _descriptionHtml, ...dbPayload } = input;
  const payload = {
    ...dbPayload,
    updated_by: session.user.id,
  };
  let id = input.id;
  if (id) {
    const { error } = await supabase.from("reports").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const createPayload = {
      ...dbPayload,
      created_by: session.user.id,
    };
    const { data, error } = await supabase
      .from("reports")
      .insert(createPayload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id;
  }
  await audit(session.user.id, input.id ? "update" : "create", "reports", id!, input.site_id);
  revalidatePublic();
  revalidatePath("/admin/reports");
  return { id };
}

export async function softDeleteReport(id: string, siteId: string | null) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "reports.write", siteId)) {
    throw new Error("Forbidden: missing reports.write permission");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("reports")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "delete", "reports", id, siteId);
  revalidatePublic();
  revalidatePath("/admin/reports");
}

export async function removeDuplicateReports(siteId: string) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "reports.write", siteId)) {
    throw new Error("Forbidden: missing reports.write permission");
  }
  
  const supabase = await createClient();
  const { data: allReports } = await supabase
    .from("reports")
    .select("id, title, year, site_id, created_at")
    .or(`site_id.is.null,site_id.eq.${siteId}`)
    .is("deleted_at", null)
    .order("created_at", { ascending: true });
    
  if (!allReports || allReports.length === 0) {
    return { deleted: 0, message: "No reports found" };
  }

  // Group by title and year to find duplicates
  const reportMap = new Map<string, ReportItem[]>();
  allReports.forEach((report: ReportItem) => {
    const key = `${report.title.trim().toLowerCase()}-${report.year}`;
    if (!reportMap.has(key)) {
      reportMap.set(key, []);
    }
    reportMap.get(key)!.push({
      id: report.id,
      created_at: report.created_at,
      title: report.title,
      year: report.year
    });
  });

  // Find duplicates (keep the first one, delete the rest)
  const idsToDelete: string[] = [];
  reportMap.forEach((items) => {
    if (items.length > 1) {
      // Sort by created_at to ensure we keep the oldest
      items.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      // Keep the first ID (oldest), delete the rest
      idsToDelete.push(...items.slice(1).map(item => item.id));
    }
  });
  
  if (idsToDelete.length === 0) {
    return { deleted: 0, message: "No duplicates found" };
  }
  
  // Delete duplicates
  const { error } = await supabase
    .from("reports")
    .update({ deleted_at: new Date().toISOString() })
    .in("id", idsToDelete);
    
  if (error) {
    console.error('[removeDuplicateReports] Delete error:', error);
    throw new Error(error.message);
  }
  
  await audit(session.user.id, "bulk_delete", "reports", null, siteId, { 
    deleted_count: idsToDelete.length 
  });
  
  revalidatePublic();
  revalidatePath("/admin/reports");
  
  return { 
    deleted: idsToDelete.length, 
    message: `Removed ${idsToDelete.length} duplicate reports` 
  };
}

export async function saveCounter(input: {
  id?: string;
  site_id: string | null;
  key?: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  placement: string;
  image_url?: string | null;
  description?: string | null;
  descriptionHtml?: string;
  status: "draft" | "published";
  sort_order?: number;
}) {
  const session = await requireSession();
  if (!assertSiteAccess(session, input.site_id) || !hasPermission(session, "counters.write", input.site_id)) {
    throw new Error("Forbidden: missing counters.write permission");
  }
  const supabase = await createClient();
  const resolvedKey = await makeUniqueCounterKey(
    input.site_id,
    input.key?.trim() || input.label,
    input.placement,
    input.id
  );
  // Remove descriptionHtml from database payload as it's not in the schema
  const { descriptionHtml: _descriptionHtml, ...dbPayload } = input;
  const payload = {
    ...dbPayload,
    key: resolvedKey,
    decimals: input.decimals ?? 0,
    updated_by: session.user.id,
    created_by: session.user.id,
  };
  let id = input.id;
  if (id) {
    const { error } = await supabase
      .from("achievement_counters")
      .update(payload)
      .eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from("achievement_counters")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    id = data.id;
  }
  await audit(
    session.user.id,
    input.id ? "update" : "create",
    "achievement_counters",
    id!,
    input.site_id,
  );
  revalidatePublic();
  revalidatePath("/admin/counters");
  return { id };
}

export async function softDeleteCounter(id: string, siteId: string | null) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "counters.write", siteId)) {
    throw new Error("Forbidden: missing counters.write permission");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("achievement_counters")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "delete", "achievement_counters", id, siteId);
  revalidatePublic();
  revalidatePath("/admin/counters");
}

export async function updateSubmission(input: {
  id: string;
  site_id: string;
  status?: SubmissionStatus;
  internal_notes?: string;
  assigned_to?: string | null;
}) {
  const session = await requireSession();
  if (!assertSiteAccess(session, input.site_id) || !hasPermission(session, "submissions.write", input.site_id)) {
    throw new Error("Forbidden: missing submissions.write permission");
  }
  const supabase = await createClient();
  const { id, site_id, ...rest } = input;
  const { error } = await supabase
    .from("form_submissions")
    .update(rest)
    .eq("id", id)
    .eq("site_id", site_id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "update", "form_submissions", id, site_id, rest);
  revalidatePath("/admin/submissions");
}

export async function softDeleteSubmission(id: string, siteId: string | null) {
  const session = await requireSession();
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "submissions.write", siteId)) {
    throw new Error("Forbidden: missing submissions.write permission");
  }
  const { createServiceClient } = await import("@/lib/supabase/admin");
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("form_submissions")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await audit(session.user.id, "delete", "form_submissions", id, siteId);
  revalidatePath("/admin/submissions");
}

export async function uploadMedia(formData: FormData) {
  const session = await requireSession();
  const siteId = (formData.get("site_id") as string) || null;
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "media.write", siteId)) {
    throw new Error("Forbidden: missing media.write permission");
  }

  const file = formData.get("file") as File | null;
  const altText = (formData.get("alt_text") as string) || "";
  if (!file) throw new Error("No file provided");

  const data = await uploadMediaFile(session.user.id, siteId, file, altText);
  revalidatePath("/admin/media");
  return data;
}

/** Upload one or more images in one round-trip; returns public URLs + asset ids. */
export async function uploadProgramImages(formData: FormData) {
  const session = await requireSession();
  const siteId = (formData.get("site_id") as string) || null;
  if (!assertSiteAccess(session, siteId) || !hasPermission(session, "programs.write", siteId)) {
    throw new Error("Forbidden: missing programs.write permission");
  }

  const files = formData
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (!files.length) throw new Error("No files provided");
  if (files.length > 50) throw new Error("Upload up to 50 images at a time");

  const uploaded = [];
  for (const file of files) {
    if (!file.type.startsWith("image/")) {
      throw new Error(`${file.name} is not an image`);
    }
    uploaded.push(await uploadMediaFile(session.user.id, siteId, file));
  }

  revalidatePath("/admin/media");
  return uploaded.map((row) => ({
    id: row.id as string,
    image_url: row.public_url as string,
    media_asset_id: row.id as string,
    alt_text: (row.alt_text as string | null) ?? null,
  }));
}

async function uploadMediaFile(
  userId: string,
  siteId: string | null,
  file: File,
  altText = "",
) {
  const isPdf = file.type === "application/pdf";
  const isImage = file.type.startsWith("image/");
  if (!isPdf && !isImage) throw new Error("Only images and PDFs are allowed");
  if (isImage && file.size > 5 * 1024 * 1024) throw new Error("Image max 5MB");
  if (isPdf && file.size > 20 * 1024 * 1024) throw new Error("PDF max 20MB");

  const bucket = isPdf ? "reports" : "media";
  const ext = file.name.split(".").pop()?.toLowerCase() || (isPdf ? "pdf" : "bin");
  const path = `${siteId ?? "shared"}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${ext}`;

  const supabase = await createClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, buffer, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error(uploadError.message);

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(path);

  const { data, error } = await supabase
    .from("media_assets")
    .insert({
      site_id: siteId,
      kind: isPdf ? "pdf" : "image",
      bucket,
      path,
      public_url: publicUrl,
      file_name: file.name,
      mime_type: file.type,
      size_bytes: file.size,
      alt_text: altText || null,
      created_by: userId,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  await audit(userId, "upload", "media_assets", data.id, siteId);
  return data;
}

export async function saveSiteAnnouncement(input: {
  site_id: string;
  enabled: boolean;
  badge: string;
  badge_ur: string;
  message: string;
  message_ur: string;
  action_label: string;
  action_label_ur: string;
  action_href: string;
  dismissible: boolean;
}): Promise<AnnouncementSettings> {
  const session = await requireSession();
  const siteId = input.site_id?.trim();
  if (!siteId) {
    throw new Error("Target site is required.");
  }

  const isSiteAdmin = session.memberships.some(
    (m) => m.is_site_admin && m.site_id === siteId,
  );
  const canEditAnnouncement =
    session.isSuperAdmin ||
    isSiteAdmin ||
    hasPermission(session, "posts.write", siteId) ||
    hasPermission(session, "programs.write", siteId) ||
    hasPermission(session, "counters.write", siteId);

  if (!assertSiteAccess(session, siteId) || !canEditAnnouncement) {
    throw new Error("Forbidden: missing permission to update announcement bar");
  }

  const badge = input.badge.trim();
  const badgeUr = input.badge_ur.trim();
  const message = input.message.trim();
  const messageUr = input.message_ur.trim();
  const actionLabel = input.action_label.trim();
  const actionLabelUr = input.action_label_ur.trim();
  const actionHref = sanitizeAnnouncementHref(input.action_href);

  if (input.enabled && !message) {
    throw new Error("Announcement message (English) is required when enabled.");
  }
  if (badge.length > 60 || badgeUr.length > 80) {
    throw new Error("Badge text is too long (max 60 English / 80 Urdu chars).");
  }
  if (message.length > 300 || messageUr.length > 400) {
    throw new Error("Message is too long (max 300 English / 400 Urdu chars).");
  }
  if (actionLabel.length > 60 || actionLabelUr.length > 80) {
    throw new Error("Action label is too long (max 60 English / 80 Urdu chars).");
  }

  const service = createServiceClient();
  const { data: siteRow, error: fetchError } = await service
    .from("sites")
    .select("id, settings")
    .eq("id", siteId)
    .single();

  if (fetchError || !siteRow) {
    throw new Error(fetchError?.message ?? "Target site not found.");
  }

  const existingSettings =
    siteRow.settings && typeof siteRow.settings === "object"
      ? (siteRow.settings as Record<string, unknown>)
      : {};

  const announcement: AnnouncementSettings = {
    enabled: Boolean(input.enabled),
    badge,
    badge_ur: badgeUr,
    message,
    message_ur: messageUr,
    action_label: actionLabel,
    action_label_ur: actionLabelUr,
    action_href: actionHref,
    dismissible: Boolean(input.dismissible),
    updated_at: new Date().toISOString(),
  };

  const nextSettings = {
    ...existingSettings,
    announcement,
  };

  const { error: updateError } = await service
    .from("sites")
    .update({ settings: nextSettings })
    .eq("id", siteId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  await audit(session.user.id, "update", "site_announcement", siteId, siteId, {
    enabled: announcement.enabled,
    badge: announcement.badge,
    action_href: announcement.action_href,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/announcement");

  return announcement;
}
