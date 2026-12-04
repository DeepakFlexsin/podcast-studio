import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { VideoLightboxProvider } from "@/components/video/lightbox";
import { ReelsPinned } from "@/components/video/reels-pinned";
import type { VideoItem } from "@/components/video/types";

/** Home page teaser for the video editing showcase: pinned sideways-scrolling reels. */
export function EditingReels({ videos }: { videos: VideoItem[] }) {
  if (!videos.length) return null;
  return (
    <VideoLightboxProvider>
      <section aria-label="Video editing" className="py-24 sm:py-32 lg:py-0">
        <ReelsPinned
          videos={videos}
          eyebrow="Video editing"
          title="Edits that stop the scroll."
          lede="Reels, YouTube, ads and podcast clips. Keep scrolling to flip through; click any reel to watch with sound."
          action={
            <ButtonLink href="/editing" variant="secondary">
              Full showreel <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          }
        />
      </section>
    </VideoLightboxProvider>
  );
}
