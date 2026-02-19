import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = "https://rain-sim.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Rain Simulation | Interactive 2D & 3D Rain Physics",
  description:
    "An interactive physics simulation of rain hitting a liquid surface. Explore 2D and 3D visualizations with adjustable drop size, speed, angle, viscosity, and more. Built with Next.js and Three.js.",
  keywords: [
    "rain simulation",
    "physics simulation",
    "three.js",
    "interactive",
    "2D simulation",
    "3D simulation",
    "liquid physics",
    "WebGL",
    "rain drops",
  ],
  authors: [{ name: "Henry Tolenaar" }],
  creator: "Henry Tolenaar",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Rain Simulation | Interactive 2D & 3D Rain Physics",
    description:
      "Explore an interactive physics simulation of rain hitting a liquid surface with adjustable parameters.",
    siteName: "Rain Simulation",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rain Simulation | Interactive 2D & 3D Rain Physics",
    description:
      "Explore an interactive physics simulation of rain hitting a liquid surface with adjustable parameters.",
    creator: "@henrytolenaar",
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Rain Simulation",
    description:
      "An interactive physics simulation of rain hitting a liquid surface with 2D and 3D visualizations.",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    author: {
      "@type": "Person",
      name: "Henry Tolenaar",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href="/favicon-96x96.png" sizes="96x96" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#0a0e1a" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased bg-[#0a0e1a] text-white`}>
        {children}
      </body>
    </html>
  );
}
