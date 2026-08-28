import type { Post as CmsPost, Program as CmsProgram } from "@/lib/cms/types";
import { programsPage } from "@/data/projects";

type ProgramItem = {
  slug: string;
  donateLink: string;
};

/** Shape expected by existing blog UI cards/detail. */
export type BlogCardModel = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
};

export type BlogDetailModel = BlogCardModel & {
  body: {
    body: string[];
    tags: string[];
    // Rich text HTML version (optional, for future use)
    bodyHtml?: string;
  };
};

export function toBlogCard(post: CmsPost): BlogCardModel {
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    date,
    image: post.image_url || "/images/awfca/page-title.jpg",
  };
}

export function toBlogDetail(post: CmsPost): BlogDetailModel {
  const body = post.body ?? {};
  return {
    ...toBlogCard(post),
    body: {
      body: body.body ?? [post.excerpt].filter(Boolean),
      tags: body.tags ?? post.tags ?? [],
      // Include rich text HTML version if available
      bodyHtml: body.bodyHtml,
    },
  };
}

export type ProgramCardModel = {
  slug: string;
  navLabel: string;
  category: string;
  title: string;
  image: string;
  featuredImage: string;
  summary: string[];
  gallery: string[];
  donateLink?: string;
};

export function toProgramCard(program: CmsProgram): ProgramCardModel {
  const gallery = (program.gallery ?? [])
    .map((item) => item.image_url)
    .filter(Boolean);

  // Fallback to static data donateLink if CMS doesn't have one
  const staticProgram = programsPage.items.find((p: ProgramItem) => p.slug === program.slug);
  const donateLink = program.donate_link || staticProgram?.donateLink || "https://app.irm.io/awfca.ca";

  const coverImage = program.image_url || gallery[0] || "/images/awfca/page-title.jpg";
  // Featured image fallback chain: explicit featured → first gallery → cover
  const featuredImage = program.featured_image_url || gallery[0] || coverImage;

  return {
    slug: program.slug,
    navLabel: program.nav_label,
    category: program.category,
    title: program.title,
    image: coverImage,
    featuredImage,
    summary: program.summary ?? [],
    gallery,
    donateLink,
  };
}
