import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://awfca.ca";
  
  // Static pages
  const staticPages = [
    "",
    "/about",
    "/contact",
    "/donate",
    "/projects",
    "/blog",
    "/faqs",
    "/reports",
    "/services",
    "/testimonials",
    "/volunteers",
    "/privacy-policy",
    "/terms-and-conditions",
    "/disclaimer",
    "/donation-policy",
  ];

  // Generate sitemap entries for static pages
  const staticEntries = staticPages.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  // Program pages (dynamic - these would typically come from your CMS)
  const programSlugs = [
    "orphan-support-project",
    "student-scholarship-breaking-barriers-building-futures",
    "computer-training-institute",
    "mobile-health-unit",
    "new-beginnings-program",
    "collective-qurbani-project",
    "emergency-relief-fund",
    "zakaat-fund",
    "sadaqah-tul-fitr",
    "fidyaa",
    "clean-water-project",
  ];

  const programEntries = programSlugs.map((slug) => ({
    url: `${baseUrl}/projects/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  // Blog pages (dynamic - these would typically come from your CMS)
  const blogSlugs = [
    "awfca-food-relief-program",
    "education-initiatives-in-chitral",
    "healthcare-outreach-programs",
  ];

  const blogEntries = blogSlugs.map((slug) => ({
    url: `${baseUrl}/blog/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...programEntries, ...blogEntries];
}
