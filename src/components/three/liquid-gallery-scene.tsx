"use client";

/**
 * Work hero: project covers fill the screen and *melt* into one another as
 * you scroll: a noise-driven liquid dissolve with an accent-coloured burn
 * edge. Scroll speed adds RGB split + a wave warp; the cursor is a
 * magnifying lens. One full-screen shader plane. Loaded lazily.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import "./three-console";
import { isLiteDevice } from "./scene-controls";
import type { SceneControls } from "./scene-controls";

export type LiquidImage = { key: string; src: string | null; accent: string };

type Props = {
  items: LiquidImage[];
  controls: MutableRefObject<SceneControls>;
  /** Called with the index of the cover currently on screen. */
  onActive?: (index: number) => void;
};

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uA;
  uniform sampler2D uB;
  uniform vec3 uAccentA;
  uniform vec3 uAccentB;
  uniform float uMix;
  uniform float uTime;
  uniform float uSpeed;
  uniform vec2 uMouse;
  uniform vec2 uRes;
  uniform vec2 uSizeA;
  uniform vec2 uSizeB;
  uniform float uHasA;
  uniform float uHasB;
  varying vec2 vUv;

  // Simplex-ish value noise.
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
    return v;
  }
  vec2 cover(vec2 uv, vec2 size) {
    float rs = uRes.x / uRes.y, ri = size.x / size.y;
    vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
    return (uv - 0.5) * s + 0.5;
  }
  vec3 sampleCover(sampler2D t, vec2 uv, vec2 size, float has, vec3 accent, float split) {
    vec2 c = cover(uv, size);
    vec3 img = vec3(
      texture2D(t, c + vec2(split, 0.0)).r,
      texture2D(t, c).g,
      texture2D(t, c - vec2(split, 0.0)).b
    );
    vec3 fb = mix(accent, vec3(0.03), length(uv - vec2(0.2, 0.1)));
    return mix(fb, img, has);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;

    // Cursor lens: magnify + slight barrel around the pointer.
    vec2 m = uMouse;
    vec2 dv = (uv - m) * vec2(aspect, 1.0);
    float dist = length(dv);
    float lens = smoothstep(0.22, 0.0, dist);
    uv = mix(uv, m + (uv - m) * 0.82, lens);

    // Scroll-speed warp.
    uv.x += sin(uv.y * 10.0 + uTime * 2.0) * 0.012 * uSpeed;
    float split = 0.004 + 0.02 * uSpeed;

    // Liquid dissolve: a noise field decides which pixels melt first.
    float n = fbm(uv * 3.0 + vec2(uTime * 0.05, 0.0));
    float edge = 0.12;
    float t = smoothstep(uMix * (1.0 + edge) - edge, uMix * (1.0 + edge), n);
    vec2 drip = vec2(0.0, (1.0 - t) * t * 0.25);
    vec3 a = sampleCover(uA, uv + drip, uSizeA, uHasA, uAccentA, split);
    vec3 b = sampleCover(uB, uv - drip, uSizeB, uHasB, uAccentB, split);
    vec3 col = mix(b, a, t);

    // Glowing burn line where the two covers meet.
    float burn = smoothstep(0.0, 0.5, t) * smoothstep(1.0, 0.5, t);
    col += mix(uAccentA, uAccentB, 0.5) * burn * 1.6;

    // Lens ring + vignette + film grain.
    col += vec3(1.0) * smoothstep(0.012, 0.0, abs(dist - 0.22)) * 0.25;
    col *= 1.0 - smoothstep(0.4, 1.1, length((vUv - 0.5) * vec2(aspect, 1.0)));
    col += (hash(vUv * uRes + uTime) - 0.5) * 0.05;
    gl_FragColor = vec4(col * 0.78, 1.0);
  }
`;

function loadAll(items: LiquidImage[]) {
  const loader = new THREE.TextureLoader();
  return items.map((it) => {
    const entry = { tex: null as THREE.Texture | null, size: new THREE.Vector2(16, 10), accent: new THREE.Color(it.accent) };
    if (it.src) {
      if (/^https?:/.test(it.src)) loader.setCrossOrigin("anonymous");
      entry.tex = loader.load(it.src, (t) => {
        const img = t.image as { width: number; height: number };
        entry.size.set(img.width, img.height);
      });
    }
    return entry;
  });
}

function Liquid({ items, controls, onActive }: Props) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const size = useThree((s) => s.size);
  const textures = useMemo(() => loadAll(items), [items]);
  useEffect(() => () => textures.forEach((t) => t.tex?.dispose()), [textures]);

  const uniforms = useMemo(
    () => ({
      uA: { value: null as THREE.Texture | null },
      uB: { value: null as THREE.Texture | null },
      uAccentA: { value: new THREE.Color() },
      uAccentB: { value: new THREE.Color() },
      uSizeA: { value: new THREE.Vector2(16, 10) },
      uSizeB: { value: new THREE.Vector2(16, 10) },
      uHasA: { value: 0 },
      uHasB: { value: 0 },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uSpeed: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRes: { value: new THREE.Vector2(1, 1) },
    }),
    [],
  );

  const smooth = useRef(0);
  const last = useRef(0);
  const speed = useRef(0);
  const active = useRef(-1);

  useFrame((state, dt) => {
    const m = mat.current;
    if (!m) return;
    const u = m.uniforms;
    const n = textures.length;
    // Scroll walks through every cover (finishing a little before the hero ends).
    const target = Math.min(1, controls.current.progress / 0.85) * (n - 1);
    smooth.current = THREE.MathUtils.damp(smooth.current, target, 3.5, dt);
    const f = Math.max(0, Math.min(smooth.current, n - 1.0001));
    const i = Math.floor(f);
    const a = textures[i];
    const b = textures[Math.min(i + 1, n - 1)];
    u.uA.value = a.tex;
    u.uB.value = b.tex;
    u.uHasA.value = a.tex?.image ? 1 : 0;
    u.uHasB.value = b.tex?.image ? 1 : 0;
    u.uSizeA.value.copy(a.size);
    u.uSizeB.value.copy(b.size);
    u.uAccentA.value.copy(a.accent);
    u.uAccentB.value.copy(b.accent);
    u.uMix.value = f - i; // 0 = cover A, 1 = cover B

    const v = Math.abs(smooth.current - last.current) / Math.max(dt, 0.001);
    last.current = smooth.current;
    speed.current = THREE.MathUtils.damp(speed.current, Math.min(v, 2.5), 6, dt);
    u.uSpeed.value = speed.current;
    u.uTime.value += dt;
    u.uRes.value.set(size.width, size.height);
    const mouse = u.uMouse.value as THREE.Vector2;
    mouse.x = THREE.MathUtils.damp(mouse.x, state.pointer.x * 0.5 + 0.5, 8, dt);
    mouse.y = THREE.MathUtils.damp(mouse.y, state.pointer.y * 0.5 + 0.5, 8, dt);

    const shown = Math.round(f);
    if (shown !== active.current) {
      active.current = shown;
      onActive?.(shown);
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} depthTest={false} />
    </mesh>
  );
}

export default function LiquidGalleryScene(props: Props) {
  const [visible, setVisible] = useState(true);
  const [lite] = useState(isLiteDevice);
  const wrap = useRef<HTMLDivElement>(null);
  const { controls } = props;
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
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        aria-hidden
        dpr={lite ? 1 : [1, 1.5]}
        frameloop={visible ? "always" : "never"}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
      >
        <Liquid {...props} />
      </Canvas>
    </div>
  );
}
