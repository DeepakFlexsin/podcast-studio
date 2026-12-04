"use client";

import { useSyncExternalStore } from "react";

/** Current year, read on the client so static pages never show a stale year. */
export function CurrentYear() {
  const year = useSyncExternalStore(
    () => () => {},
    () => new Date().getFullYear(),
    () => null,
  );
  return <>{year}</>;
}
