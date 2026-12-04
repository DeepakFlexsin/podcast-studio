import { getSettings } from "@/lib/settings";
import { waLink } from "@/lib/site-settings";
import { WhatsappIcon } from "@/components/icons/social";

/** Floating WhatsApp button (bottom-right); hidden until a number is set in /admin/settings. */
export async function WhatsappButton() {
  const href = waLink(await getSettings());
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1f9d55] text-white shadow-lg shadow-black/30 transition-transform duration-300 hover:scale-110"
    >
      <WhatsappIcon width={26} height={26} />
    </a>
  );
}
