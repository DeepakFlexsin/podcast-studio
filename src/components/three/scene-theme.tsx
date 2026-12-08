"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Colours the 3D scenes need per theme. Matches --bg / --accent in globals.css.
 * Dark: glowing additive particles on near-black. Light: solid (normal-blended)
 * particles in deeper tones, since additive glow washes out to white on a light page.
 */
export function useSceneTheme() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";
  return dark
    ? { dark, bg: "#0a0a0c", accent: "#ff5a36", base: "#a8566e", spark: "#ff8a66", blending: THREE.AdditiveBlending }
    : { dark, bg: "#f7f5f2", accent: "#d63a12", base: "#7a4a5c", spark: "#d63a12", blending: THREE.NormalBlending };
}

/** Fog (and optionally an opaque background) in the page colour, updated live when the theme flips. */
export function Atmosphere({ color, near, far, background = false }: { color: string; near?: number; far?: number; background?: boolean }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { scene } = get();
    if (near != null && far != null) {
      // Keep the same Fog object: some scenes retune near/far every frame.
      if (scene.fog instanceof THREE.Fog) scene.fog.color.set(color);
      else scene.fog = new THREE.Fog(color, near, far);
    }
    scene.background = background ? new THREE.Color(color) : null;
  }, [get, color, near, far, background]);
  return null;
}
