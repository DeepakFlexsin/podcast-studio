/** Shared labels for service / work categories. */
export const categoryLabels = {
  talent: "Talent & Brand",
  content: "Video Editing & Content",
  software: "Software Development",
} as const;

export type Category = keyof typeof categoryLabels;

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
