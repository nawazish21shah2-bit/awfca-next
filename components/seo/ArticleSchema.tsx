import Script from "next/script";

interface ArticleSchemaProps {
  title: string;
  description: string;
  author: string;
  publishDate: string;
  url: string;
  imageUrl?: string;
}

export function ArticleSchema({
  title,
  description,
  author,
  publishDate,
  url,
  imageUrl = "/images/awfca/page-title.jpg",
}: ArticleSchemaProps) {
  const articleData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    author: {
      "@type": "Organization",
      name: author,
    },
    publisher: {
      "@type": "Organization",
      name: "Arrahman Welfare Foundation Canada",
      logo: {
        "@type": "ImageObject",
        url: "https://awfca.ca/images/favicon.png",
      },
    },
    datePublished: publishDate,
    dateModified: publishDate,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    image: {
      "@type": "ImageObject",
      url: imageUrl,
      width: 1200,
      height: 630,
    },
  };

  return (
    <Script
      id="article-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(articleData),
      }}
    />
  );
}
