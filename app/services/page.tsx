import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore AWFCA services across humanitarian aid, education, social welfare, and religious charitable giving.",
};

export default function ServicesPage() {
  return (
    <>
      <div className="container-site" style={{ padding: "120px 0", textAlign: "center" }}>
        <h1>Page Under Construction</h1>
        <p>This page is currently being updated. Please visit our <Link href="/projects">Projects & Campaigns</Link> page instead.</p>
      </div>
    </>
  );
}
