"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const WORDS = ["Creators", "Influencers"];
const ARTICLES = ["", ""];
const INTERVAL = 2200;

export function CyclingLabel({ showArticle = false }: { showArticle?: boolean }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), INTERVAL);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="relative inline-flex overflow-hidden" style={{ minWidth: showArticle ? "11ch" : "7ch" }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={WORDS[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
        >
          {showArticle ? `${ARTICLES[index]} ${WORDS[index]}` : WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
