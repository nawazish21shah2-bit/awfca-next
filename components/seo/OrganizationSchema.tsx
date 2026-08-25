import Script from "next/script";

export function OrganizationSchema() {
  const orgData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Arrahman Welfare Foundation Canada",
    "alternateName": "AWFCA",
    "url": "https://awfca.ca",
    "logo": "https://awfca.ca/images/favicon.png",
    "description": "Arrahman Welfare Foundation Canada is a CRA-registered charity fighting poverty through food support, education, healthcare, and emergency relief.",
    "foundingDate": "2018",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "CA",
      "addressRegion": "ON",
      "addressLocality": "Mississauga",
      "postalCode": "L5B 1B5",
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+1-416-123-4567",
      "contactType": "customer service",
      "email": "info@awfca.ca",
      "areaServed": "CA",
      "availableLanguage": ["English"],
    },
    "sameAs": [
      "https://www.facebook.com/awfca",
      "https://twitter.com/awfca_ca",
      "https://www.instagram.com/awfca_ca",
      "https://www.linkedin.com/company/awfca",
    ],
    "taxID": "123456789RT0001",
  };

  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "url": "https://awfca.ca",
    "name": "AWFCA — Arrahman Welfare Foundation Canada",
    "description": "Arrahman Welfare Foundation Canada is a CRA-registered charity fighting poverty through food support, education, healthcare, and emergency relief.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://awfca.ca/search?q={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <Script
        id="organization-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgData),
        }}
      />
      <Script
        id="website-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteData),
        }}
      />
    </>
  );
}
