import Image from "next/image";
import { Heart, Gift, Users, Sparkles } from "lucide-react";
import { projects } from "@/data/home";
import { Button } from "@/components/ui/Button";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { FadeInUp } from "@/components/effects/FadeInUp";

const initiativeIcons = [Gift, Heart, Users, Sparkles];

export function Projects() {
  return (
    <section className="projects-section">
      <div className="container-site projects-section__grid">
        <div className="glass-image projects-image">
          <Image
            src={projects.image}
            alt="AWFCA Collective Wedding Project ceremony"
            width={595}
            height={591}
            sizes="(max-width: 991px) 100vw, 48vw"
            className="projects-image__media"
          />
        </div>

        <div className="projects-content">
          <FadeInUp>
            <SectionEyebrow className="projects-eyebrow">
              {projects.eyebrow}
            </SectionEyebrow>
          </FadeInUp>

          <AnimatedHeading text={projects.title} className="projects-title" />

          <FadeInUp delay={100}>
            <p className="projects-description">{projects.text}</p>
          </FadeInUp>

          <FadeInUp delay={200} className="projects-initiatives">
            {projects.initiatives.map((item, index) => {
              const Icon = initiativeIcons[index] ?? Heart;
              return (
                <div className="projects-initiative" key={item}>
                  <span className="projects-initiative__icon">
                    <Icon />
                  </span>
                  <h3>{item}</h3>
                </div>
              );
            })}
          </FadeInUp>

          <FadeInUp delay={300} className="projects-footer">
            <Button href={projects.cta.href}>{projects.cta.label}</Button>
          
          </FadeInUp>
        </div>
      </div>
    </section>
  );
}
