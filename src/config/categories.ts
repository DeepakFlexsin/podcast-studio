/** Shared labels for service / work categories. */
export const categoryLabels = {
  talent: "Talent & Brand",
  content: "Video Editing & Content",
  software: "Software Development",
} as const;

export type Category = keyof typeof categoryLabels;

/** Where each kind of service lives on the site (there are no separate service pages). */
export const categoryHref: Record<Category, string> = {
  talent: "/talent",
  content: "/editing",
  software: "/development",
};
export const serviceHref = (category: string) => categoryHref[category as Category] ?? "/contact";

/** Suggested talent categories (admin can type any). */
export const talentCategories = ["Actor", "Influencer", "Athlete", "Musician", "Comedian", "Creator", "Speaker", "Model"];

/** Categories for the video editing showcase. */
export const videoCategories = {
  reels: "Reels & Shorts",
  youtube: "YouTube",
  ads: "Ads & Brand Films",
  podcast: "Podcast Clips",
  motion: "Motion Graphics",
} as const;

export type VideoCategory = keyof typeof videoCategories;
