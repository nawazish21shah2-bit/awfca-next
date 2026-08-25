import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { VolunteersGrid } from "@/components/volunteers/VolunteersGrid";
import { volunteersPage } from "@/data/volunteers";
import { generatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "Our Volunteers — Meet the AWFCA Team",
  description: "Meet the dedicated volunteers who make AWFCA's mission possible. Learn about our team members and how you can join us in making a difference.",
  path: "/volunteers",
  ogImage: "/images/awfca/page-title.jpg",
});

export default function VolunteersPage() {
  return (
    <>
      <PageHero
        title={volunteersPage.hero.title}
        breadcrumbs={[...volunteersPage.hero.breadcrumbs]}
        background={volunteersPage.hero.background}
      />
      <VolunteersGrid />
    </>
  );
}
