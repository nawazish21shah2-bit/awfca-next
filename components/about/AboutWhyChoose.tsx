import Image from "next/image";
import { aboutPage } from "@/data/about";
import { Button } from "@/components/ui/Button";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { FadeInUp } from "@/components/effects/FadeInUp";

export function AboutWhyChoose() {
  const { whyChoose } = aboutPage;

  return (
    <section className="about-page-why">
      <div className="container-site about-page-why__inner">
        <div className="about-page-why__visual">
          <FadeInUp className="about-page-why__collage">
            <div className="glass-image about-page-why__image about-page-why__image--1">
              <Image
                src={whyChoose.images[0]}
                alt="AWFCA community support activities"
                width={410}
                height={600}
                sizes="(max-width: 991px) 48vw, 32vw"
              />
            </div>
            <div className="glass-image about-page-why__image about-page-why__image--2">
              <Image
                src={whyChoose.images[1]}
                alt="Volunteer team collaboration"
                width={300}
                height={300}
                sizes="(max-width: 991px) 40vw, 23vw"
              />
            </div>
          </FadeInUp>
        </div>

        <div className="about-page-why__content">
          <FadeInUp>
            <SectionEyebrow className="about-page-why__eyebrow">
              {whyChoose.eyebrow}
            </SectionEyebrow>
          </FadeInUp>
          <AnimatedHeading
            text={whyChoose.title}
            className="about-page-why__title"
          />
          <FadeInUp delay={100}>
            <p className="about-page-why__text">{whyChoose.text}</p>
          </FadeInUp>

          <FadeInUp delay={180} className="about-page-why__features">
            {whyChoose.features.map((feature, index) => (
              <div key={feature.title} className="about-page-why__feature">
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>
            ))}
          </FadeInUp>
          <FadeInUp delay={260} className="about-page-why__footer">
            <Button href={whyChoose.cta.href}>
              {whyChoose.cta.label}
            </Button>
          </FadeInUp>
        </div>
      </div>
    </section>
  );
}
