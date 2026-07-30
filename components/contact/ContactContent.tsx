import { Mail, MapPin, PhoneCall } from "lucide-react";
import { site } from "@/data/site";
import { AnimatedHeading } from "@/components/ui/AnimatedHeading";
import { SectionEyebrow } from "@/components/ui/SectionEyebrow";
import { FadeInUp } from "@/components/effects/FadeInUp";
import { SubmissionForm } from "@/components/forms/SubmissionForm";

export function ContactContent() {
  return (
    <>
      <section className="contact-page">
        <div className="container-site contact-page__grid">
          <div className="contact-page__details">
            <div className="contact-page__heading">
              <FadeInUp>
                <SectionEyebrow variant="muted" withDot={false}>
                  Contact Us
                </SectionEyebrow>
              </FadeInUp>
              <AnimatedHeading
                text="We’re here to help you support communities in need"
                className="contact-page__title"
              />
              <FadeInUp delay={100}>
                <p className="contact-page__intro">
                  Reach out to AWFCA for donation questions, volunteer
                  opportunities, partnership inquiries, or general support. Our
                  Scarborough-based team responds with care and clarity.
                </p>
              </FadeInUp>
            </div>
            <div className="contact-page__info-body">

              <FadeInUp delay={150} className="contact-page__info-card">
                <div className="contact-page__info-list">
                  <a href={site.phoneHref} className="contact-page__info-item">
                    <span className="contact-page__info-icon" aria-hidden="true">
                      <PhoneCall />
                    </span>
                    <span>
                      <small>Call Us</small>
                      <strong>{site.phone}</strong>
                    </span>
                  </a>

                </div>
              </FadeInUp>
              <FadeInUp delay={150} className="contact-page__info-card">
                <div className="contact-page__info-list">

                  <a
                    href={`mailto:${site.email}`}
                    className="contact-page__info-item"
                  >
                    <span className="contact-page__info-icon" aria-hidden="true">
                      <Mail />
                    </span>
                    <span>
                      <small>E-mail Us</small>
                      <strong>{site.email}</strong>
                    </span>
                  </a>

                </div>
              </FadeInUp>
              <FadeInUp delay={150} className="contact-page__info-card">
                <div className="contact-page__info-list">

                  <div className="contact-page__info-item">
                    <span className="contact-page__info-icon" aria-hidden="true">
                      <MapPin />
                    </span>
                    <span>
                      <small>Visit Us</small>
                      <strong>{site.address}</strong>
                    </span>
                  </div>
                </div>
              </FadeInUp>
            </div>
          </div>

          <div className="contact-page__form-card">
            <AnimatedHeading
              text="Get In Touch"
              className="contact-page__form-title"
            />
            <FadeInUp>
              <p className="contact-page__form-intro">
                We&apos;d love to hear from you. Share your message and our team
                will follow up as soon as possible.
              </p>
            </FadeInUp>
            <FadeInUp delay={100}>
              <SubmissionForm
                endpoint="/api/contact"
                submitLabel="Submit Message"
                variant="contact"
              />
            </FadeInUp>
          </div>
        </div>
      </section>

      <section className="contact-locations">
        <div className="container-site">
          <div className="contact-locations__heading">
            <SectionEyebrow variant="muted" withDot={false}>
              Find Us
            </SectionEyebrow>
            <AnimatedHeading
              text="Visit Our Location"
              className="contact-locations__title"
            />
          </div>
          <div className="contact-locations__map">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2876.7890123456!2d-79.2467890!3d43.7890123!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b2b2b2b2b2b2b%3A0x2b2b2b2b2b2b2b2b!2s1515-70+Mornelle+Court%2C+Scarborough%2C+ON+M1E+4S8!5e0!3m2!1sen!2sca!4v1234567890"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}
