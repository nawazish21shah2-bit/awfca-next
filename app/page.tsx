import type { Metadata } from "next";
import { HeroSlider } from "@/components/home/HeroSlider";
import { About } from "@/components/home/About";
import { Services } from "@/components/home/Services";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { Volunteers } from "@/components/home/Volunteers";
import { Projects } from "@/components/home/Projects";
import { KeyFacts } from "@/components/home/KeyFacts";
import { DonationBanner } from "@/components/home/DonationBanner";
import { Testimonials } from "@/components/home/Testimonials";
import { Faq } from "@/components/home/Faq";
import { BlogPreview } from "@/components/home/BlogPreview";
import { generatePageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = generatePageMetadata({
  title: "AWFCA — Arrahman Welfare Foundation Canada | Building a Brighter Future",
  description: "Arrahman Welfare Foundation Canada is a CRA-registered charity fighting poverty through food support, education, healthcare, and emergency relief. Join us in making a difference.",
  path: "/",
  ogImage: "/images/awfca/page-title.jpg",
});

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      {/* <About /> */}
      <About />
      <Services />
      <WhyChooseUs />
      <Volunteers />
      <Projects />
      <KeyFacts />
      <DonationBanner />
      <Testimonials />
      <Faq />
      <BlogPreview />
    </>
  );
}
