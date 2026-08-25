import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { FaqsContent } from "@/components/faqs/FaqsContent";
import { faqPage } from "@/data/faqs";
import { generatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "FAQs — Frequently Asked Questions About AWFCA",
  description: "Find answers to common questions about AWFCA's programs, donations, Zakat eligibility, and how we use your contributions to fight poverty.",
  path: "/faqs",
  ogImage: "/images/awfca/page-title.jpg",
});

export default function FaqsPage() {
  return (
    <>
      <PageHero
        title={faqPage.hero.title}
        breadcrumbs={[...faqPage.hero.breadcrumbs]}
        background={faqPage.hero.background}
      />
      <FaqsContent />
    </>
  );
}
