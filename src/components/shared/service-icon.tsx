import {
  Clapperboard,
  Code2,
  Cpu,
  Globe,
  Megaphone,
  Mic,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Video,
  type LucideIcon,
} from "lucide-react";

/** Icon names the admin can pick for a service. */
export const serviceIcons: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  star: Star,
  mic: Mic,
  megaphone: Megaphone,
  code: Code2,
  smartphone: Smartphone,
  globe: Globe,
  cpu: Cpu,
  shield: ShieldCheck,
  video: Video,
  clapperboard: Clapperboard,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = serviceIcons[name] ?? Sparkles;
  return <Icon className={className} aria-hidden />;
}
