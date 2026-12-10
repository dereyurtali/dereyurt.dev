import type { Metadata, Viewport } from "next";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

const SITE = "https://ali.dereyurt.dev";
const DESCRIPTION =
  "Computer engineer in Istanbul: AI systems in production, embedded software, satellite ground systems and machine learning research.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Ali Dereyurt — Computer Engineer",
    template: "%s — Ali Dereyurt",
  },
  description: DESCRIPTION,
  applicationName: "Ali Dereyurt",
  authors: [{ name: "Ali Dereyurt", url: SITE }],
  creator: "Ali Dereyurt",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "Ali Dereyurt",
    title: "Ali Dereyurt — Computer Engineer",
    description: DESCRIPTION,
    locale: "en_US",
    // Each page brings its own share image (opengraph-image.tsx next to it).
  },
  twitter: {
    card: "summary_large_image",
    title: "Ali Dereyurt — Computer Engineer",
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ali Dereyurt",
  url: SITE,
  jobTitle: "Computer Engineer",
  description: DESCRIPTION,
  address: { "@type": "PostalAddress", addressLocality: "Istanbul", addressCountry: "TR" },
  email: "mailto:ali@dereyurt.dev",
  sameAs: [
    "https://github.com/dereyurtali",
    "https://www.linkedin.com/in/alidereyurt/",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbfbfb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the project pages mark <html> with a class before
    // first paint (see ProjectPage), which React would otherwise report as a mismatch.
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_LD) }}
        />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
