/**
 * Static site config. Business details (name, contacts, socials) live in the
 * database and are edited in /admin/settings; see lib/settings.ts.
 */
export const siteConfig = {
  // Name, tagline, city, phone, WhatsApp, email, address and socials are edited in /admin/settings.
  name: "Bondiva",
  description:
    "We provide podcast hosts (celebrities, creators and experts) for your show. We also build web and mobile software, and edit your episodes, reels and videos.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_IN",
} as const;

export type NavItem = { label: string; href: string; description?: string };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Talent", href: "/talent" },
  { label: "Development", href: "/development" },
  { label: "Editing", href: "/editing" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { title: string; items: NavItem[] }[] = [
  {
    title: "Talent & brand",
    items: [
      { label: "Talent roster", href: "/talent" },
      { label: "My bookings", href: "/account" },
      { label: "Get a quote", href: "/contact" },
    ],
  },
  {
    title: "Software",
    items: [
      { label: "Software development", href: "/development" },
      { label: "Projects we've built", href: "/development#builds" },
      { label: "How we work", href: "/development#process" },
      { label: "Get a free estimate", href: "/contact" },
    ],
  },
  {
    title: "Video editing",
    items: [
      { label: "Showreel", href: "/editing" },
      { label: "All edits", href: "/editing#edits" },
      { label: "Send your footage", href: "/contact" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
    ],
  },
];
