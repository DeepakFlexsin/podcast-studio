"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Hand, MessageCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Magnetic } from "@/components/motion/magnetic";
import type { DevControls } from "@/components/three/coder-character-scene";

const CoderCharacterScene = dynamic(() => import("@/components/three/coder-character-scene"), { ssr: false });

const LINES = [
  "Hey there! 👋 I'm Dev. Got an idea? Let's code it together.",
  "Websites, apps, AI tools… I build them all. 🚀",
  "You'll get a live demo link every week. No surprises.",
  "Tell me your idea. I'll send a fixed quote in 24 hours. ✨",
];

/**
 * Our coder mascot walks up to you, waves and says hello. Tap him to wave again.
 * The headline and buttons sit beside him (below on phones).
 */
export function MeetDev({ whatsapp }: { whatsapp?: string | null }) {
  const reduce = !!useReducedMotion();
  const controls = useRef<DevControls>({ active: false, pokes: 0, talking: false });
  const [arrived, setArrived] = useState(false);
  const [typed, setTyped] = useState("");
  const [line, setLine] = useState(0);
  const text = LINES[line];
  const onArrive = useCallback(() => setArrived(true), []);

  // Typewriter for the speech bubble (by grapheme, so emoji stay whole). Dev's mouth moves while it types.
  useEffect(() => {
    if (!arrived) return;
    const ctl = controls.current;
    const chars = Array.from(text);
    let i = reduce ? chars.length - 1 : 0; // reduced motion: show it all at once
    ctl.talking = !reduce;
    const id = setInterval(() => {
      i += 1;
      setTyped(chars.slice(0, i).join(""));
      if (i >= chars.length) {
        clearInterval(id);
        ctl.talking = false;
      }
    }, 40);
    return () => {
      clearInterval(id);
      ctl.talking = false;
    };
  }, [arrived, reduce, text]);

  return (
    <section aria-labelledby="meet-dev-title" className="relative overflow-hidden py-16 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[70%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)]" />
      <Container className="grid items-center gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div className="order-2 min-w-0 lg:order-1">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-[0.2em] text-accent"
          >
            Meet your developer
          </motion.p>
          <motion.h2
            id="meet-dev-title"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 text-[clamp(2rem,4.5vw,3.6rem)] font-semibold leading-[1.02]"
          >
            Don&apos;t just hire coders. <span className="text-accent">Build with us.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 max-w-lg text-base leading-relaxed text-fg-muted sm:text-lg"
          >
            Talk directly to the people writing your code. No middlemen, no jargon. Just clear updates, honest advice and a product you&apos;re proud of.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap gap-3"
          >
            <Magnetic>
              <ButtonLink href="/contact" size="lg">
                Develop your code with us <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </Magnetic>
            {whatsapp && (
              <Magnetic>
                <ButtonLink href={whatsapp} size="lg" variant="secondary">
                  <MessageCircle className="h-4 w-4" aria-hidden /> Say hi on WhatsApp
                </ButtonLink>
              </Magnetic>
            )}
          </motion.div>
        </div>

        {/* Stage */}
        <div
          className="relative order-1 h-[min(66svh,520px)] cursor-pointer select-none sm:h-[560px] lg:order-2"
          onClick={() => {
            controls.current.pokes += 1;
            if (arrived) setLine((n) => (n + 1) % LINES.length);
          }}
          role="presentation"
        >
          <CoderCharacterScene controls={controls} reduce={reduce} onArrive={onArrive} />

          <AnimatePresence>
            {arrived && (
              <motion.div
                initial={{ opacity: 0, scale: 0.6, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="absolute left-2 top-2 max-w-[15rem] origin-bottom-right rounded-3xl rounded-br-md border border-border bg-bg-elevated/95 px-4 py-3 text-sm font-medium shadow-xl backdrop-blur sm:left-4 sm:top-6 sm:max-w-[17rem] sm:text-base"
              >
                <p aria-live="polite" className="min-h-[2.5em]">
                  {typed}
                  {typed.length < text.length && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-accent" />}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {arrived && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
              className="pointer-events-none absolute bottom-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-bg-elevated/80 px-3 py-1 text-xs text-fg-muted backdrop-blur"
              aria-hidden
            >
              <Hand className="h-3.5 w-3.5" /> Tap Dev to say hi
            </motion.p>
          )}
        </div>
      </Container>
    </section>
  );
}
