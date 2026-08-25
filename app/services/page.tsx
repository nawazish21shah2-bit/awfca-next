import type { Metadata } from "next";
import { servicesPage } from "@/data/services";
import { PageHero } from "@/components/ui/PageHero";
import { Services } from "@/components/home/Services";
import { Testimonials } from "@/components/home/Testimonials";
import { Faq } from "@/components/home/Faq";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore AWFCA services across humanitarian aid, education, social welfare, and religious charitable giving.",
};

export default function ServicesPage() {
  const { hero } = servicesPage;

  return (
    <>
      {/* Services page commented out - duplicate of projects page */}
      {/* <PageHero
        title={hero.title}
        breadcrumbs={hero.breadcrumbs}
        background={hero.background}
      />
      <Services />
      <Testimonials />
      <Faq /> */}
      <div className="container-site" style={{ padding: "120px 0", textAlign: "center" }}>
        <h1>Page Under Construction</h1>
        <p>This page is currently being updated. Please visit our <a href="/projects">Projects & Campaigns</a> page instead.</p>
      </div>
    </>
  );
}
