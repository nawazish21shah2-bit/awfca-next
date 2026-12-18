import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { headers } from "next/headers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/effects/Preloader";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { OrganizationSchema } from "@/components/seo/OrganizationSchema";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import "./globals.css";
import "./styles/scroll-to-top.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "opsz"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default:
      "AWFCA — Arrahman Welfare Foundation Canada | Building a Brighter Future",
    template: "%s — AWFCA",
  },
  description:
    "Arrahman Welfare Foundation Canada is a CRA-registered charity fighting poverty through food support, education, healthcare, and emergency relief.",
  keywords: [
    "AWFCA",
    "Arrahman Welfare Foundation Canada",
    "charity",
    "nonprofit",
    "Canada",
    "poverty relief",
    "humanitarian aid",
    "Zakat",
    "emergency relief",
    "education",
    "healthcare",
    "orphan support",
    "clean water",
    "food relief",
    "social welfare",
    "religious giving",
    "Sadaqah",
    "Fidyaa",
    "Qurbani"
  ],
  authors: [{ name: "Arrahman Welfare Foundation Canada" }],
  creator: "Arrahman Welfare Foundation Canada",
  publisher: "Arrahman Welfare Foundation Canada",
  metadataBase: new URL("https://awfca.ca"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_CA",
    url: "https://awfca.ca",
    siteName: "AWFCA — Arrahman Welfare Foundation Canada",
    title: "AWFCA — Arrahman Welfare Foundation Canada | Building a Brighter Future",
    description: "Arrahman Welfare Foundation Canada is a CRA-registered charity fighting poverty through food support, education, healthcare, and emergency relief.",
    images: [
      {
        url: "/images/awfca/page-title.jpg",
        width: 1200,
        height: 630,
        alt: "Arrahman Welfare Foundation Canada",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AWFCA — Arrahman Welfare Foundation Canada | Building a Brighter Future",
    description: "Arrahman Welfare Foundation Canada is a CRA-registered charity fighting poverty through food support, education, healthcare, and emergency relief.",
    images: ["/images/awfca/page-title.jpg"],
    creator: "@awfca_ca",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "your-google-verification-code",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
  },
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a1a" },
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/favicon.png", type: "image/png", sizes: "300x300" },
      { url: "/images/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/images/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
  manifest: "/manifest.json",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const h = await headers();
  const pathname = h.get("x-pathname") ?? "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable} h-full`}>
      <body className="min-h-full flex flex-col font-sans antialiased" suppressHydrationWarning>
        <ThemeProvider>
          {isAdmin ? (
            children
          ) : (
            <>
              <OrganizationSchema />
              <MetaPixel />
              <a
                href="#content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[10001] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-primary"
              >
                Skip to content
              </a>
              <Preloader />
              <Header />
              <main id="content" className="flex-1">
                {children}
              </main>
              <Footer />
              <ScrollToTop />
            </>
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
