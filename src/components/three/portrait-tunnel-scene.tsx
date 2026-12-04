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

export type TunnelImage = { key: string; src: string | null; accent: string };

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
  uniform vec2 uRepeat;
  uniform vec2 uOffset;
  uniform float uHasMap;
  uniform float uFade;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    // Liquid ripple rings spreading from the cursor.
    float d = distance(uv, uMouse);
    uv += normalize(uv - uMouse + 0.0001) * sin(d * 40.0 - uTime * 6.0) * 0.012 * uHover * exp(-d * 4.0);
    vec2 tuv = uv * uRepeat + uOffset;
    // Chromatic split grows on hover.
    float s = 0.006 * uHover;
    vec3 col = vec3(
      texture2D(uMap, tuv + vec2(s, 0.0)).r,
      texture2D(uMap, tuv).g,
      texture2D(uMap, tuv - vec2(s, 0.0)).b
    );
    vec3 fallback = mix(uAccent, vec3(0.04), uv.y * 0.9 + 0.1);
    col = mix(fallback, col, uHasMap);
    // Accent rim glow.
    vec2 e = min(vUv, 1.0 - vUv);
    float rim = 1.0 - smoothstep(0.0, 0.05, min(e.x, e.y));
    col += uAccent * rim * (0.35 + uHover * 0.9);
    // Desaturate until hovered: the hovered face "comes alive".
    float g = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(g) * 0.85, col, 0.55 + uHover * 0.45);
    gl_FragColor = vec4(col, uFade);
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

  const uniforms = useMemo(() => {
    const u = {
      uMap: { value: null as THREE.Texture | null },
      uAccent: { value: new THREE.Color(item.accent) },
      uHover: { value: 0 },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRepeat: { value: new THREE.Vector2(1, 1) },
      uOffset: { value: new THREE.Vector2(0, 0) },
      uHasMap: { value: 0 },
      uFade: { value: 1 },
    };
    if (item.src) {
      const loader = new THREE.TextureLoader();
      if (/^https?:/.test(item.src)) loader.setCrossOrigin("anonymous");
      u.uMap.value = loader.load(item.src, (t) => {
        const img = t.image as { width: number; height: number };
        const a = img.width / img.height;
        const target = 3 / 4;
        if (a > target) {
          u.uRepeat.value.set(target / a, 1);
          u.uOffset.value.set((1 - target / a) / 2, 0);
        } else {
          u.uRepeat.value.set(1, a / target);
          u.uOffset.value.set(0, (1 - a / target) / 2);
        }
        u.uHasMap.value = 1;
      });
    }
    return u;
  }, [item.src, item.accent]);

  useEffect(() => () => uniforms.uMap.value?.dispose(), [uniforms]);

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
      // Dissolve as it nears the camera (and fade in from the fog at the far end).
      if (u) u.uFade.value = (1 - THREE.MathUtils.smoothstep(m.position.z, 0.2, 3.2)) * THREE.MathUtils.smoothstep(-d, -depth, -depth + 3);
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
      <planeGeometry args={[1.8, 2.4, 24, 24]} />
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
        onCreated={({ scene }) => {
          scene.background = new THREE.Color("#000000");
          scene.fog = new THREE.Fog("#000000", 4, 22);
        }}
      >
        <Tunnel {...props} />
        <Sparkles count={lite ? 60 : 160} scale={[10, 8, 60]} position={[0, 0, -25]} size={2.4} speed={0.4} opacity={0.7} color="#ff8a66" />
      </Canvas>
    </div>
  );
}
