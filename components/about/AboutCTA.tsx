import { site } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { FadeInUp } from "@/components/effects/FadeInUp";
import { SectionEyebrow } from "../ui/SectionEyebrow";
import { AnimatedHeading } from "../ui/AnimatedHeading";
import { text } from "stream/consumers";

export function AboutCTA() {
  return (
    <section className="about-cta">
      <div className="container-site about-cta__inner">
        <div className="about-cta__content">
          <FadeInUp>
            <FadeInUp>
              <SectionEyebrow className="about-page-why__eyebrow">
                Join Our Mission
              </SectionEyebrow>
            </FadeInUp>

             <AnimatedHeading
                        text="Make a Difference Today"
                        className="about-cta__title"
                      />
            <p className="about-cta__text">
              Your support helps us continue our vital work in poverty relief, education, 
              healthcare, and community development. Together, we can build a brighter future 
              for those in need around the world.
            </p>
            <div className="about-cta__actions">
              <Button href={site.donateUrl}>Donate Now</Button>
              <Button href="/volunteers/apply" variant="secondary">
                Become a Volunteer
              </Button>
            </div>
          </FadeInUp>
        </div>
      </div>
    </section>
  );
}
