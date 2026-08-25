import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { BlogGrid } from "@/components/blog/BlogGrid";
import { pageHeroImages } from "@/data/page-heroes";
import { generatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "Blog — Stories of Impact from AWFCA",
  description: "Read the latest AWFCA updates, campaign stories, and community impact reports. Discover how your donations are making a real difference in people's lives.",
  path: "/blog",
  ogImage: "/images/awfca/page-title.jpg",
});

export default function BlogPage() {
  return (
    <>
      <PageHero
        title="Stories of impact from the field"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
        ]}
        background={pageHeroImages.blog}
      />
      <BlogGrid />
    </>
  );
}
