import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/settings";
import { ThemeProvider } from "@/components/providers/theme-provider";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { name, tagline } = await getSettings();
  const description = tagline || siteConfig.description;
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${name} | Celebrity Brand Promotions, Video Editing & Software`,
      template: `%s | ${name}`,
    },
    description,
    applicationName: name,
    keywords: [
      "celebrity brand promotions",
      "influencer marketing India",
      "book celebrities for events",
      "video editing services",
      "reels editing",
      "YouTube video editing",
      "custom web app development",
      "mobile app development India",
      "talent management agency",
      name,
    ],
    authors: [{ name }],
    creator: name,
    publisher: name,
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      siteName: name,
      url: "/",
      title: `${name} | Celebrity Brand Promotions, Video Editing & Software`,
      description,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | Celebrity Brand Promotions, Video Editing & Software`,
      description,
      images: ["/opengraph-image"],
    },
    alternates: { canonical: "/" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
    verification: {
      google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || undefined,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0c" },
    { media: "(prefers-color-scheme: light)", color: "#f7f5f2" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { name, email, phone, city, instagram, youtube, linkedin, x, facebook } = await getSettings();

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/opengraph-image`,
    ...(email && { email }),
    ...(phone && { telephone: phone }),
    ...(city && { address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "IN" } }),
    sameAs: [instagram, youtube, linkedin, x, facebook].filter(Boolean),
  };

  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable} antialiased`} suppressHydrationWarning>
      <head>
        <Script
          id="init-classes"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.classList.add('js');try{if(!sessionStorage.getItem('intro-seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/^\\/admin/.test(location.pathname)){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},6000)}}catch(e){}})()",
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema).replace(/</g, "\\u003c") }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
