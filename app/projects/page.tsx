import type { Metadata } from "next";
import { programsPage } from "@/data/projects";
import { getProgramCategory } from "@/data/program-categories";
import { categoryHeroImages } from "@/data/page-heroes";
import { PageHero } from "@/components/ui/PageHero";
import { ProgramsGrid } from "@/components/projects/ProgramsGrid";
import { generatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "Our Projects — Making a Difference Through AWFCA Programs",
  description: "Explore AWFCA projects supporting education, healthcare, hunger relief, orphan support, and community welfare. Zakat-eligible charitable initiatives in Canada and Pakistan.",
  path: "/projects",
  ogImage: "/images/awfca/projects/expect.jpg",
});

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function ProjectsPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const active = getProgramCategory(category);
  const { hero } = programsPage;
  const background =
    (active && categoryHeroImages[active.id]) || hero.background;

  return (
    <>
      <PageHero
        title={active?.label ?? hero.title}
        breadcrumbs={
          active
            ? [
                ...hero.breadcrumbs,
                { label: active.shortLabel, href: active.href },
              ]
            : hero.breadcrumbs
        }
        background={background}
      />
      <ProgramsGrid categoryId={category} />
    </>
  );
}
