"use client";

/**
 * Image version of the /editing video ring: portraits or covers on a curved
 * 3D carousel (React Three Fiber). Drag to spin with inertia, hover to lift a
 * panel, click to open it. Scroll progress (written by GSAP) spins the ring
 * and pushes the camera inside. Loaded lazily by <CinematicHero/>.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import "./three-console";
import { isLiteDevice } from "./scene-controls";
import type { SceneControls } from "./scene-controls";
import { Atmosphere, useSceneTheme } from "./scene-theme";

export type RingImage = {
  key: string;
  src: string | null;
  accent: string;
  /** Panel width / height (e.g. 3/4 for portraits, 16/10 for covers). */
  aspect: number;
};

type Props = {
  items: RingImage[];
  controls: MutableRefObject<SceneControls>;
  onSelect?: (index: number) => void;
  sparkColor?: string;
};

const GAP = 0.35;
const HEIGHT = 3.2;

function bentPlane(w: number, h: number, radius: number) {
  const g = new THREE.PlaneGeometry(w, h, 32, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) / radius;
    p.setX(i, Math.sin(a) * radius);
    p.setZ(i, Math.cos(a) * radius - radius);
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

/** Accent gradient with initials-free glow, used when an item has no image yet. */
function fallbackTexture(accent: string) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 64, 96);
  g.addColorStop(0, accent);
  g.addColorStop(1, "#0b0b0e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 96);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Panel({ item, angle, radius, index, onSelect, dragged }: {
  item: RingImage;
  angle: number;
  radius: number;
  index: number;
  onSelect?: (i: number) => void;
  dragged: MutableRefObject<boolean>;
}) {
  const w = HEIGHT * item.aspect;
  const h = HEIGHT;
  const geo = useMemo(() => bentPlane(w, h, radius), [w, h, radius]);
  const frame = useMemo(() => bentPlane(w + 0.12, h + 0.12, radius + 0.01), [w, h, radius]);
  const mesh = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const [hover, setHover] = useState(false);

  const tex = useMemo(() => {
    if (!item.src) return fallbackTexture(item.accent);
    const loader = new THREE.TextureLoader();
    if (/^https?:/.test(item.src)) loader.setCrossOrigin("anonymous");
    const aspect = item.aspect;
    // Cover-fit the image onto the panel once its real size is known.
    const t = loader.load(item.src, (loaded) => {
      const img = loaded.image as { width: number; height: number };
      const imgAspect = img.width / img.height;
      if (imgAspect > aspect) {
        loaded.repeat.set(aspect / imgAspect, 1);
        loaded.offset.set((1 - loaded.repeat.x) / 2, 0);
      } else {
        loaded.repeat.set(1, imgAspect / aspect);
        loaded.offset.set(0, (1 - loaded.repeat.y) / 2);
      }
      loaded.needsUpdate = true;
    });
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [item.src, item.accent, item.aspect]);

  useEffect(
    () => () => {
      tex.dispose();
      geo.dispose();
      frame.dispose();
    },
    [tex, geo, frame],
  );

  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    const s = THREE.MathUtils.damp(m.scale.x, hover ? 1.07 : 1, 10, dt);
    m.scale.setScalar(s);
    if (glow.current) glow.current.opacity = THREE.MathUtils.damp(glow.current.opacity, hover ? 1 : 0.18, 10, dt);
  });

  return (
    <group rotation-y={angle}>
      <group position-z={radius}>
        <mesh
          ref={mesh}
          geometry={geo}
          onPointerOver={(e) => {
            if (!onSelect) return;
            e.stopPropagation();
            setHover(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHover(false);
            document.body.style.cursor = "";
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (!dragged.current) onSelect?.(index);
          }}
        >
          <meshBasicMaterial map={tex} side={THREE.DoubleSide} toneMapped={false} />
          <mesh geometry={frame} position-z={-0.02}>
            <meshBasicMaterial ref={glow} color={item.accent} transparent opacity={0.18} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        </mesh>
      </group>
    </group>
  );
}

function Ring({ items, controls, onSelect }: Props) {
  const group = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const drag = useRef({ down: false, x: 0, offset: 0, vel: 0 });
  const dragged = useRef(false);

  const { radius, angles } = useMemo(() => {
    const widths = items.map((it) => HEIGHT * it.aspect + GAP);
    const circ = widths.reduce((a, b) => a + b, 0);
    const radius = Math.max(4.2, circ / (Math.PI * 2));
    const angles: number[] = [];
    for (let i = 0, acc = 0; i < widths.length; acc += widths[i], i++) angles.push((acc + widths[i] / 2) / radius);
    return { radius, angles };
  }, [items]);

  useEffect(() => {
    const el = gl.domElement;
    const d = drag.current;
    const down = (e: PointerEvent) => {
      d.down = true;
      d.x = e.clientX;
      dragged.current = false;
    };
    const move = (e: PointerEvent) => {
      if (!d.down) return;
      const dx = e.clientX - d.x;
      d.x = e.clientX;
      if (Math.abs(dx) > 1) dragged.current = true;
      d.vel = dx * 0.006;
      d.offset += d.vel;
    };
    const up = () => {
      d.down = false;
      setTimeout(() => (dragged.current = false), 0);
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [gl]);

  const spin = useRef(0);
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const { pointer } = state;
    const d = drag.current;
    const p = controls.current.progress;
    if (!d.down) {
      d.offset += d.vel;
      d.vel *= 0.94;
    }
    spin.current += dt * 0.06;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, -(spin.current + d.offset + p * Math.PI * 1.25), 6, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.1 + pointer.y * 0.08 - p * 0.12, 4, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -pointer.x * 0.05, 4, dt);
    const cam = state.camera;
    cam.position.z = THREE.MathUtils.damp(cam.position.z, radius + 7.5 - p * 4.2, 5, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 1.1 - p * 0.9 + pointer.y * 0.25, 4, dt);
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={group} position-y={-0.55}>
      {items.map((it, i) => (
        <Panel key={it.key} item={it} angle={angles[i]} radius={radius} index={i} onSelect={onSelect} dragged={dragged} />
      ))}
    </group>
  );
}

export default function ImageRingScene(props: Props) {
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
    <div ref={wrap} className="absolute inset-x-0 top-[30%] bottom-[30%] touch-pan-y md:inset-0">
      <Canvas
        aria-hidden
        dpr={lite ? 1 : [1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 34, position: [0, 1.1, 14], near: 0.1, far: 80 }}
        gl={{ antialias: !lite, powerPreference: "high-performance" }}
      >
        <Atmosphere color={theme.bg} near={9} far={24} />
        <Ring {...props} />
        <Sparkles count={lite ? 35 : 90} scale={[18, 9, 18]} size={2.2} speed={0.35} opacity={theme.dark ? 0.6 : 0.8} color={props.sparkColor ?? theme.spark} />
      </Canvas>
    </div>
  );
}
