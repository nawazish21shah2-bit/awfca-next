import Image from "next/image";
import Link from "next/link";
import { Folder } from "lucide-react";
import { getRequestSite } from "@/lib/cms/site";
import { getPublishedPrograms } from "@/lib/cms/content";
import { toProgramCard, type ProgramCardModel } from "@/lib/cms/view-models";
import {
  getProgramCategory,
  programCategories,
  type ProgramCategory,
} from "@/data/program-categories";
import { programsPage } from "@/data/programs";
import { FadeInUp } from "@/components/effects/FadeInUp";
import { Button } from "@/components/ui/Button";

type Props = {
  categoryId?: string | null;
};

function ProgramCard({
  item,
  index,
}: {
  item: ProgramCardModel;
  index: number;
}) {
  return (
    <FadeInUp delay={index * 80}>
      <article className="program-item">
        <div className="program-item__image image-shine">
          <Link href={`/programs/${item.slug}`}>
            <Image
              src={item.image}
              alt={item.title}
              width={640}
              height={468}
              sizes="(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="program-item__media"
            />
          </Link>
        </div>

        <div className="program-item__body">
          <div className="program-item__meta">
            <ul>
              <li>
                <span>
                  <Folder aria-hidden />
                  {item.category}
                </span>
              </li>
            </ul>
          </div>

          <div className="program-item__content">
            <h2>
              <Link href={`/programs/${item.slug}`}>{item.title}</Link>
            </h2>
          </div>

          <div className="program-item__btn">
            <Button
              href={`/programs/${item.slug}`}
              variant="secondary"
              showIcon={false}
            >
              Learn More
            </Button>
            <Button
              href={item.donateLink || "https://app.irm.io/awfca.ca"}
              variant="primary"
              showIcon={false}
            >
              Donate Now
            </Button>
          </div>
        </div>
      </article>
    </FadeInUp>
  );
}

function groupPrograms(
  items: ProgramCardModel[],
  categories: readonly ProgramCategory[],
) {
  const bySlug = new Map(items.map((item) => [item.slug, item]));
  return categories
    .map((category) => ({
      category,
      items: category.programSlugs
        .map((slug) => bySlug.get(slug))
        .filter((item): item is ProgramCardModel => Boolean(item)),
    }))
    .filter((group) => group.items.length > 0);
}

export async function ProgramsGrid({ categoryId = null }: Props) {
  const site = await getRequestSite();
  const items = (await getPublishedPrograms(site.id)).map(toProgramCard);
  const activeCategory = getProgramCategory(categoryId);
  const groups = activeCategory
    ? groupPrograms(items, [activeCategory])
    : groupPrograms(items, programCategories);

  return (
    <section className="programs-section">
      <div className="container-site programs-section__inner">
        <FadeInUp className="programs-section__intro">
          <p>
            {activeCategory
              ? `Explore AWFCA’s ${activeCategory.shortLabel.toLowerCase()} initiatives — practical support delivered with compassion and accountability.`
              : programsPage.intro}
          </p>
        </FadeInUp>

        <div className="programs-category-nav" aria-label="Project categories">
          <Link
            href="/programs"
            className={!activeCategory ? "is-active" : undefined}
          >
            All Projects
          </Link>
          {programCategories.map((category) => (
            <Link
              key={category.id}
              href={`/programs?category=${category.id}`}
              className={activeCategory?.id === category.id ? "is-active" : undefined}
            >
              {category.shortLabel}
            </Link>
          ))}
        </div>

        {groups.map(({ category, items: groupItems }) => (
          <div key={category.id} className="programs-category-block">
            {!activeCategory ? (
              <div className="programs-category-block__head">
                <h2>{category.label}</h2>
                {/* <Link href={category.href}>View category</Link> */}
              </div>
            ) : null}
            <div className="programs-grid">
              {groupItems.map((item, index) => (
                <ProgramCard key={item.slug} item={item} index={index} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
