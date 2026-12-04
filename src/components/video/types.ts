export type VideoItem = {
  slug: string;
  title: string;
  client: string;
  category: string;
  format: string;
  videoUrl: string | null;
  embedUrl: string | null;
  posterUrl: string | null;
  beforeUrl: string | null;
  description: string;
  tools: string[];
  duration: string | null;
  views: number;
  accent: string;
};
