import { ArrowUpRight } from "lucide-react";
import { faqPage } from "@/data/faqs";
import { getRequestSite } from "@/lib/cms/site";
import {
  getPublishedFaqCategories,
  getPublishedFaqItems,
} from "@/lib/cms/content";
import { Accordion } from "@/components/ui/Accordion";
import { FadeInUp } from "@/components/effects/FadeInUp";
import { FaqSchema } from "@/components/seo/FaqSchema";

export async function FaqsContent() {
  const site = await getRequestSite();
  const categories = await getPublishedFaqCategories(site.id);
  const items = await getPublishedFaqItems(site.id);

  const grouped = categories.map((category) => ({
    id: category.code,
    label: category.label,
    items: items
      .filter(
        (item) =>
          item.category_id === category.id &&
          (item.placement === "page" || item.placement === "both"),
      )
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((item) => ({
        question: item.question,
        answer: item.answer, // Now contains HTML with links
      })),
  }));

  // Extract all FAQs for schema markup
  const allFaqs = grouped.flatMap(item => 
    item.items.map(faq => ({
      question: faq.question,
      answer: faq.answer.replace(/<[^>]*>/g, ''), // Strip HTML for schema
    }))
  );

  return (
    <>
      <FaqSchema faqs={allFaqs} />
      <section className="faqs-page">
        <div className="container-site faqs-page__grid">
          <aside className="faqs-page__sidebar">
            <FadeInUp>
              <nav className="faqs-page__nav" aria-label="FAQ categories">
                <ul>
                  {grouped.map((item) => (
                    <li key={item.id}>
                      <a href={`#faq-${item.id}`}>
                        <ArrowUpRight aria-hidden="true" />
                        <span>{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </FadeInUp>

            <FadeInUp delay={100}>
              <div className="faqs-page__contact">
                <div className="faqs-page__contact-copy">
                  <h3>{faqPage.contact.title}</h3>
                  <p>{faqPage.contact.text}</p>
                </div>
                <p className="faqs-page__contact-email">
                  Email Us:{" "}
                  <a href={`mailto:${faqPage.contact.email}`}>
                    {faqPage.contact.email}
                  </a>
                </p>
              </div>
            </FadeInUp>
          </aside>

          <div className="faqs-page__main">
            {grouped.map((category) => (
              <section
                id={`faq-${category.id}`}
                className="faqs-page__group"
                key={category.id}
              >
                <h2 className="faqs-page__heading">{category.label}</h2>
                <FadeInUp>
                  <Accordion
                    items={category.items.map(item => ({
                      question: item.question,
                      answer: item.answer // HTML content with links
                    }))}
                    defaultOpen={0}
                    className="faqs-page__accordion"
                  />
                </FadeInUp>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
