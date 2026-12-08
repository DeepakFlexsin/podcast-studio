"use client";

/**
 * Talent hero: a spiral tunnel of portraits floating in the dark. Scrolling
 * flies the camera *through* the tunnel; each portrait sways, glows at the
 * edges and ripples like liquid under the cursor (custom shader). Click a
 * portrait to open the profile. Loaded lazily by <CinematicHero/>.
 */
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import "./three-console";
import { isLiteDevice } from "./scene-controls";
import type { SceneControls } from "./scene-controls";
import { Atmosphere, useSceneTheme } from "./scene-theme";

export type TunnelImage = { key: string; src: string | null; accent: string; name?: string; category?: string };

const CARD_W = 600;
const CARD_H = 800;

/**
 * Bake a "guest card" texture: cover-cropped photo, bottom gradient with name +
 * category and a small mic badge. Drawn once per talent on a 2D canvas.
 * `img` null = no photo (or it failed to load): an accent gradient with initials.
 */
function drawCard(img: HTMLImageElement | null, item: TunnelImage) {
  const c = document.createElement("canvas");
  c.width = CARD_W;
  c.height = CARD_H;
  const ctx = c.getContext("2d")!;
  if (img) {
    const a = img.naturalWidth / img.naturalHeight;
    const t = CARD_W / CARD_H;
    // Cover-crop, biased toward the top so faces aren't cut off.
    const sw = a > t ? img.naturalHeight * t : img.naturalWidth;
    const sh = a > t ? img.naturalHeight : img.naturalWidth / t;
    const sx = (img.naturalWidth - sw) / 2;
    const sy = a > t ? 0 : (img.naturalHeight - sh) * 0.25;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, CARD_W, CARD_H);
  } else {
    const g = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
    g.addColorStop(0, item.accent);
    g.addColorStop(1, "#1a1418");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    const initials = (item.name ?? "")
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "600 200px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, CARD_W / 2, CARD_H * 0.42);
  }
  if (item.name) {
    const shade = ctx.createLinearGradient(0, CARD_H * 0.55, 0, CARD_H);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,0.85)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, CARD_H * 0.55, CARD_W, CARD_H * 0.45);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#fff";
    let size = 58;
    ctx.font = `700 ${size}px system-ui, sans-serif`;
    while (ctx.measureText(item.name).width > CARD_W - 72 && size > 30) ctx.font = `700 ${(size -= 2)}px system-ui, sans-serif`;
    ctx.fillText(item.name, 36, CARD_H - 78);
    if (item.category) {
      ctx.font = "600 26px system-ui, sans-serif";
      ctx.fillStyle = item.accent;
      ctx.fillText(item.category.toUpperCase(), 36, CARD_H - 36);
    }
  }
  // Mic badge (top-right): a podcast guest card.
  ctx.fillStyle = item.accent;
  ctx.beginPath();
  ctx.arc(CARD_W - 64, 64, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.roundRect(CARD_W - 72, 44, 16, 26, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(CARD_W - 64, 62, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(CARD_W - 64, 76);
  ctx.lineTo(CARD_W - 64, 84);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

type Props = {
  items: TunnelImage[];
  controls: MutableRefObject<SceneControls>;
  onSelect?: (index: number) => void;
};

const SPACING = 3.4; // depth between portraits
const LAPS = 2; // portraits repeat so the tunnel feels endless

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform vec2 uMouse;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Gentle flag-like sway + a bulge toward the cursor on hover.
    p.z += sin(uv.y * 3.0 + uTime * 1.2) * 0.06;
    float d = distance(uv, uMouse);
    p.z += uHover * exp(-d * d * 18.0) * 0.35;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uAccent;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uFade;
  varying vec2 vUv;

  // Rounded-rectangle distance (card is 3:4, so scale x to keep corners circular).
  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = vUv;
    // Liquid ripple rings spreading from the cursor.
    float d = distance(uv, uMouse);
    uv += normalize(uv - uMouse + 0.0001) * sin(d * 40.0 - uTime * 6.0) * 0.01 * uHover * exp(-d * 4.0);
    // Chromatic split grows on hover.
    float s = 0.005 * uHover;
    vec3 col = vec3(
      texture2D(uMap, uv + vec2(s, 0.0)).r,
      texture2D(uMap, uv).g,
      texture2D(uMap, uv - vec2(s, 0.0)).b
    );

    vec2 p = (vUv - 0.5) * vec2(0.75, 1.0);
    float dist = roundedBox(p, vec2(0.375, 0.5), 0.045);
    float shape = 1.0 - smoothstep(-0.002, 0.002, dist);
    // Accent frame that brightens on hover.
    float frame = smoothstep(-0.014 - uHover * 0.006, -0.008, dist);
    col = mix(col, uAccent, frame * (0.75 + uHover * 0.25));
    col *= 0.92 + uHover * 0.12;

    gl_FragColor = vec4(col, shape * uFade);
  }
`;

function Portrait({ item, index, slot, total, onSelect, travel, depth }: {
  item: TunnelImage;
  index: number;
  slot: number;
  total: number;
  onSelect?: (i: number) => void;
  travel: MutableRefObject<number>;
  depth: number;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const hover = useRef(0);
  const hovering = useRef(false);
  const mouse = useMemo(() => new THREE.Vector2(0.5, 0.5), []);

  // Initials card right away; the photo card replaces it once the image has loaded.
  const placeholder = useMemo(() => drawCard(null, item), [item]);
  const [photo, setPhoto] = useState<{ src: string; tex: THREE.Texture } | null>(null);
  useEffect(() => {
    if (!item.src) return;
    let cancelled = false;
    const img = new Image();
    if (/^https?:/.test(item.src)) img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (!cancelled) setPhoto({ src: item.src!, tex: drawCard(img, item) });
    };
    img.src = item.src;
    return () => {
      cancelled = true;
    };
  }, [item]);
  useEffect(() => () => placeholder.dispose(), [placeholder]);
  useEffect(() => () => photo?.tex.dispose(), [photo]);
  const map = photo && photo.src === item.src ? photo.tex : placeholder;

  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uAccent: { value: new THREE.Color(item.accent) },
      uHover: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uFade: { value: 1 },
    }),
    [map, item.accent],
  );

  // Spiral placement: alternate sides, climbing around the tunnel axis.
  const { pos, rotY } = useMemo(() => {
    const ang = slot * 2.1;
    const r = 2.6 + (slot % 3) * 0.35;
    return {
      pos: new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r * 0.55, 3.5 - slot * SPACING),
      rotY: -Math.cos(ang) * 0.5,
    };
  }, [slot]);

  useFrame((state, dt) => {
    hover.current = THREE.MathUtils.damp(hover.current, hovering.current ? 1 : 0, 6, dt);
    const u = mat.current?.uniforms;
    if (u) {
      u.uHover.value = hover.current;
      u.uTime.value += dt;
      (u.uMouse.value as THREE.Vector2).lerp(mouse, 0.2);
    }
    const m = mesh.current;
    if (m) {
      m.position.y = pos.y + Math.sin(state.clock.elapsedTime * 0.6 + slot) * 0.12;
      // Endless tunnel: portraits that pass the camera recycle to the far end (hidden by fog).
      const d = (((slot * SPACING - travel.current) % depth) + depth) % depth;
      m.position.z = 3.5 - d;
      // Dissolve as it passes the camera, and fade in at the far end of the tunnel.
      if (u) u.uFade.value = (1 - THREE.MathUtils.smoothstep(m.position.z, 1.2, 3.6)) * THREE.MathUtils.smoothstep(-d, -depth, -depth + 4);
      m.scale.setScalar(1 + hover.current * 0.08);
    }
  });

  return (
    <mesh
      ref={mesh}
      position={pos}
      rotation-y={rotY}
      onPointerMove={(e) => {
        if (e.uv) mouse.copy(e.uv);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        hovering.current = true;
        if (onSelect) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hovering.current = false;
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(index % total);
      }}
    >
      <planeGeometry args={[1.95, 2.6, 24, 24]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} side={THREE.DoubleSide} transparent depthWrite={false} />
    </mesh>
  );
}

function Tunnel({ items, controls, onSelect }: Props) {
  const slots = useMemo(() => {
    const out: { item: TunnelImage; index: number; slot: number }[] = [];
    const n = Math.max(items.length * LAPS, 10);
    for (let s = 0; s < n; s++) out.push({ item: items[s % items.length], index: s, slot: s });
    return out;
  }, [items]);
  const depth = slots.length * SPACING;
  const travel = useRef(0);
  const speed = useRef(0);
  const last = useRef(0);

  useFrame((state, dt) => {
    const p = controls.current.progress;
    // Scroll pushes you through the tunnel (with momentum); a slow drift keeps it alive.
    const dp = p - last.current;
    last.current = p;
    speed.current = THREE.MathUtils.damp(speed.current, dp * 900, 4, dt);
    travel.current += dt * 0.6 + speed.current * dt;
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, state.pointer.x * 0.8, 3, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, state.pointer.y * 0.5, 3, dt);
    cam.lookAt(state.pointer.x * 0.3, state.pointer.y * 0.2, -10);
    // Barrel-roll as you scroll deeper, plus a wider FOV "warp" at speed.
    cam.rotateZ(p * Math.PI * 0.35);
    const pc = cam as THREE.PerspectiveCamera;
    const fov = 55 + Math.min(Math.abs(speed.current) * 3, 20);
    if (Math.abs(pc.fov - fov) > 0.05) {
      pc.fov = THREE.MathUtils.damp(pc.fov, fov, 4, dt);
      pc.updateProjectionMatrix();
    }
  });

  return (
    <>
      {slots.map((s) => (
        <Portrait key={s.slot} item={s.item} index={s.index} slot={s.slot} total={items.length} onSelect={onSelect} travel={travel} depth={depth} />
      ))}
    </>
  );
}

export default function PortraitTunnelScene(props: Props) {
  const [visible, setVisible] = useState(true);
  const [lite] = useState(isLiteDevice);
  const wrap = useRef<HTMLDivElement>(null);
  const { controls } = props;
  const theme = useSceneTheme();
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      controls.current.active = e.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, [controls]);

  return (
    <div ref={wrap} className="absolute inset-0 touch-pan-y">
      <Canvas
        aria-hidden
        dpr={lite ? 1 : [1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 55, position: [0, 0, 6], near: 0.1, far: 40 }}
        gl={{ antialias: !lite, powerPreference: "high-performance" }}
      >
        <Atmosphere color={theme.bg} near={4} far={22} background />
        <Tunnel {...props} />
        <Sparkles count={lite ? 60 : 160} scale={[10, 8, 60]} position={[0, 0, -25]} size={2.4} speed={0.4} opacity={theme.dark ? 0.7 : 0.85} color={theme.spark} />
      </Canvas>
    </div>
  );
}
