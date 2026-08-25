import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { programsPage } from "@/data/projects";
import { getRequestSite } from "@/lib/cms/site";
import { getPublishedProgram, getPublishedPrograms } from "@/lib/cms/content";
import { PageHero } from "@/components/ui/PageHero";
import { ProgramDetail } from "@/components/projects/ProgramDetail";
import { generatePageMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const site = await getRequestSite();
    const programs = await getPublishedPrograms(site.id);
    return programs.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const site = await getRequestSite();
  const item = await getPublishedProgram(site.id, slug);
  
  if (!item) {
    return {};
  }

  return generatePageMetadata({
    title: item.seo_title || item.title,
    description: item.seo_description || item.summary?.[0] || "AWFCA program making a difference in communities.",
    path: `/projects/${slug}`,
    ogImage: item.image_url || programsPage.hero.background,
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const site = await getRequestSite();
  const item = await getPublishedProgram(site.id, slug);
  if (!item) notFound();

  return (
    <>
      <PageHero
        title={item.title}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Projects", href: "/projects" },
          { label: item.title, href: `/projects/${item.slug}` },
        ]}
        background={item.image_url || programsPage.hero.background}
      />
      <ProgramDetail slug={slug} />
    </>
  );
}
