import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/settings";
import { ThemeProvider } from "@/components/providers/theme-provider";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { name, tagline } = await getSettings();
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${name} | Celebrity Brand Promotions, Video Editing & Software Development`,
      template: `%s | ${name}`,
    },
    description: tagline || siteConfig.description,
    applicationName: name,
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      siteName: name,
      url: "/",
    },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: "/" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0c" },
    { media: "(prefers-color-scheme: light)", color: "#f7f5f2" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: next-themes sets the theme class before hydration.
    <html lang="en-IN" className={`${display.variable} ${body.variable} dark antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before first paint (so intro animations start hidden without a flash) and decides whether to play the once-per-session intro curtain. */}
        <script dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.classList.add('js');try{if(!sessionStorage.getItem('intro-seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/^\\/admin/.test(location.pathname)){d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},6000)}}catch(e){}})()",
          }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
