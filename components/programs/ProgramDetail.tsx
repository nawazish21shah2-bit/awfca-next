import Image from "next/image";
import Link from "next/link";
import { Heart, Folder, ShieldCheck } from "lucide-react";
import { programsPage } from "@/data/programs";
import { getRequestSite } from "@/lib/cms/site";
import { getPublishedProgram, getPublishedPrograms } from "@/lib/cms/content";
import { toProgramCard } from "@/lib/cms/view-models";
import { FadeInUp } from "@/components/effects/FadeInUp";
import { ProgramGallery } from "@/components/programs/ProgramGallery";
import { Button } from "@/components/ui/Button";
import { RichTextRenderer } from "@/components/ui/RichTextRenderer";
import type { ProgramBody } from "@/lib/cms/types";

type Props = {
  slug: string;
};

export async function ProgramDetail({ slug }: Props) {
  const site = await getRequestSite();
  const programRow = await getPublishedProgram(site.id, slug);
  if (!programRow) return null;

  const program = toProgramCard(programRow);
  const allPrograms = (await getPublishedPrograms(site.id)).map(toProgramCard);

  const body = programRow.body as ProgramBody;
  const fullContent = body.content || program.summary;
  const fullContentHtml = body.contentHtml || null;
  const galleryImages = program.gallery.filter(
    (src) => src !== program.featuredImage && src !== program.image,
  );

  // Related: same-category first, up to 3 others
  const related = allPrograms
    .filter((p) => p.slug !== slug)
    .sort((a, b) => {
      if (a.category === program.category && b.category !== program.category) return -1;
      if (b.category === program.category && a.category !== program.category) return 1;
      return 0;
    })
    .slice(0, 3);

  // Dynamic tags/pills from program body
  const tags = body.tags || ["Zakat Eligible", "Direct Impact Relief", "100% Transparent"];
  const statusBadge = body.status_badge || "Active Initiative";

  return (
    <section className="project-detail">
      <div className="container-site">
        <div className="project-detail__layout">

          {/* ── Column 1: Images & Creative Backdrop ── */}
          <FadeInUp className="project-detail__images-wrapper">
            <div className="project-detail__backdrop-glow" aria-hidden="true" />
            <div className="project-detail__images">
              <div className="project-detail__hero-container">
                <div className="project-detail__hero image-shine">
                  <Image
                    src={program.featuredImage}
                    alt={program.title}
                    width={1200}
                    height={900}
                    sizes="(max-width: 767px) 100vw, (max-width: 1024px) 100vw, 55vw"
                    priority
                    className="project-detail__hero-img"
                  />
                </div>
              </div>

              {galleryImages.length > 0 && (
                <div className="project-detail__gallery">
                  <h4 className="project-detail__gallery-title">Project Gallery</h4>
                  <ProgramGallery title={program.title} images={galleryImages} />
                </div>
              )}
            </div>
          </FadeInUp>

          {/* ── Column 2: Content + Creative CTA ── */}
          <div className="project-detail__content">
            <FadeInUp delay={60}>
              <div className="project-detail__header">
                <div className="project-detail__eyebrow-row">
                  <p className="section-eyebrow project-detail__eyebrow">
                    <Folder size={13} aria-hidden />
                    {program.category}
                  </p>
                  <span className="project-detail__status-badge">{statusBadge}</span>
                </div>
                <h2 className="project-detail__title">{program.title}</h2>
                
                {/* Visual tags below title */}
                <div className="project-detail__tags">
                  {tags.map((tag) => (
                    <span key={tag} className="project-detail__tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </FadeInUp>

            {/* Content copy */}
            <div className="project-detail__copy">
              <RichTextRenderer 
                html={fullContentHtml || undefined} 
                plainText={fullContent} 
                className="rich-text-content" 
              />
            </div>

            {/* Redesigned Glassmorphic/Accent CTA */}
            <FadeInUp delay={160}>
              <div className="project-cta-box">
                <div className="project-cta-box__glow" aria-hidden="true" />
                <div className="project-cta-box__inner">
                  <div className="project-cta-box__header">
                    {/* <div className="project-cta-box__icon" aria-hidden="true">
                      <Heart size={22} fill="currentColor" />
                    </div> */}
                    <div>
                      <h3>Support This Project</h3>
                      <p className="project-cta-box__subtitle">Your donation delivers direct aid</p>
                    </div>
                  </div>

                  <div className="project-cta-box__trust-list">
                    <div className="project-cta-box__trust-item">
                      <ShieldCheck size={16} className="text-white/80" />
                      <span>100% Donation Transparency Guarantee</span>
                    </div>
                    <div className="project-cta-box__trust-item">
                      <ShieldCheck size={16} className="text-white/80" />
                      <span>Direct Delivery to Verified Beneficiaries</span>
                    </div>
                    <div className="project-cta-box__trust-item">
                      <ShieldCheck size={16} className="text-white/80" />
                      <span>Zakat &amp; Sadaqah Eligible Campaign</span>
                    </div>
                  </div>

                  <Button
                    href={programRow.donate_link || program.donateLink || "https://app.irm.io/awfca.ca"}
                    variant="primary"
                    className="project-cta-box__btn"
                  >
                    Donate Now
                  </Button>
                </div>
              </div>
            </FadeInUp>
          </div>
        </div>
      </div>

      {/* ── Related Projects ── */}
      {related.length > 0 && (
        <div className="project-related">
          <div className="container-site">
            <FadeInUp className="project-related__head">
              <div>
                <p className="section-eyebrow">More from AWFCA</p>
                <h2 className="project-related__title">Related Projects</h2>
              </div>
              <Link href="/programs" className="project-related__view-all">
                View All Projects
              </Link>
            </FadeInUp>

            <div className="project-related__grid">
              {related.map((item, index) => (
                <FadeInUp key={item.slug} delay={index * 80}>
                  <article className="program-item program-item--creative">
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
                      <span className="program-item__badge-floating">{item.category}</span>
                    </div>
                    <div className="program-item__body">
                      <div className="program-item__content">
                        <h3>
                          <Link href={`/programs/${item.slug}`}>{item.title}</Link>
                        </h3>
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
                          Donate
                        </Button>
                      </div>
                    </div>
                  </article>
                </FadeInUp>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
