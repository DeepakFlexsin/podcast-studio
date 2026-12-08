/**
 * Static site config. Business details (name, contacts, socials) live in the
 * database and are edited in /admin/settings; see lib/settings.ts.
 */
export const siteConfig = {
  // Name, tagline, city, phone, WhatsApp, email, address and socials are edited in /admin/settings.
  name: "Bondiva",
  description:
    "We connect brands with celebrities, athletes and creators for promotions, events and collaborations, edit videos that stop the scroll, and build web and mobile software that scales.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_IN",
} as const;

export type NavItem = { label: string; href: string; description?: string };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Talent", href: "/talent" },
  { label: "Services", href: "/services" },
  { label: "Editing", href: "/editing" },
  { label: "Work", href: "/work" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Talent & brand",
    items: [
      { label: "Talent roster", href: "/talent" },
      { label: "Brand promotions", href: "/services/celebrity-brand-promotions" },
      { label: "Appearances & events", href: "/services/celebrity-appearances-events" },
      { label: "Influencer campaigns", href: "/services/influencer-campaigns" },
    ],
  },
  {
    title: "Software",
    items: [
      { label: "Web applications", href: "/services/custom-web-applications" },
      { label: "Mobile apps", href: "/services/mobile-app-development" },
      { label: "Websites & e-commerce", href: "/services/websites-and-ecommerce" },
      { label: "AI & automation", href: "/services/ai-and-automation" },
    ],
  },
  {
    title: "Video editing",
    items: [
      { label: "Showreel", href: "/editing" },
      { label: "Reels & Shorts", href: "/services/reels-shorts-editing" },
      { label: "YouTube editing", href: "/services/youtube-video-editing" },
      { label: "Ad films", href: "/services/ad-films-brand-videos" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "Our work", href: "/work" },
      { label: "All services", href: "/services" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
  },
];
