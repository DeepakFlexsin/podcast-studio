import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { footerNav, siteConfig } from "@/config/site";
import { getSettings } from "@/lib/settings";
import { socialLinks, telHref, waLink } from "@/lib/site-settings";
import { Container } from "@/components/ui/container";
import { FacebookIcon, InstagramIcon, LinkedinIcon, XIcon, YoutubeIcon } from "@/components/icons/social";
import { Logo } from "./logo";
import { CurrentYear } from "./current-year";

const ICONS = { instagram: InstagramIcon, youtube: YoutubeIcon, linkedin: LinkedinIcon, x: XIcon, facebook: FacebookIcon };

export async function Footer() {
  const s = await getSettings();
  const wa = waLink(s);
  const socials = socialLinks(s);
  return (
    <footer className="relative border-t border-border">
      <Container className="py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo name={s.name} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">
              {s.tagline || siteConfig.description}
            </p>
            <ul className="mt-6 space-y-3 text-sm text-fg-muted">
              {s.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <span>{s.address}</span>
                </li>
              )}
              {s.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <a className="hover:text-fg" href={telHref(s.phone)}>
                    {s.phone}
                  </a>
                </li>
              )}
              {s.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <a className="hover:text-fg" href={`mailto:${s.email}`}>
                    {s.email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8">
            {footerNav.map((group) => (
              <div key={group.title}>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-fg-muted">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-3">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="text-sm text-fg/85 transition-colors hover:text-accent">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-border pt-8 sm:flex-row sm:items-center">
          <p className="text-sm text-fg-muted">
            © <CurrentYear /> {s.name}.{s.city && ` Made in ${s.city}.`}
          </p>
          <div className="flex items-center gap-2">
            {socials.map(([key, label, href]) => {
              const Icon = ICONS[key];
              return (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${s.name} on ${label}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg-muted transition-colors hover:border-accent hover:text-accent"
              >
                <Icon width={16} height={16} />
              </a>
              );
            })}
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 inline-flex items-center gap-1 text-sm text-fg-muted hover:text-accent"
              >
                WhatsApp <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}
