"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import "./three-console";
import { isLiteDevice } from "./scene-controls";
import type { VideoItem } from "@/components/video/types";
import { Atmosphere, useSceneTheme } from "./scene-theme";

export type RingControls = {
  /** 0 → 1 scroll progress through the hero (written by GSAP). */
  progress: number;
  /** false while the hero is off-screen: videos pause, frame loop idles. */
  active: boolean;
};

type Props = { items: VideoItem[]; controls: MutableRefObject<RingControls>; onSelect: (index: number) => void };

const GAP = 0.35;
const SIZE: Record<string, [number, number]> = { vertical: [2, 3.56], horizontal: [3.6, 2.03], square: [2.7, 2.7] };

/** A plane bent onto a cylinder of `radius`, so panels sit flush on the ring. */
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

function Panel({ item, angle, radius, index, controls, onSelect, dragged }: {
  item: VideoItem;
  angle: number;
  radius: number;
  index: number;
  controls: MutableRefObject<RingControls>;
  onSelect: (i: number) => void;
  dragged: MutableRefObject<boolean>;
}) {
  const [w, h] = SIZE[item.format] ?? SIZE.vertical;
  const geo = useMemo(() => bentPlane(w, h, radius), [w, h, radius]);
  const frame = useMemo(() => bentPlane(w + 0.12, h + 0.12, radius + 0.01), [w, h, radius]);
  const mesh = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const [hover, setHover] = useState(false);
  const playing = useRef(false);

  // Poster first, then the live video once it has frames.
  const { video, videoTex, posterTex } = useMemo(() => {
    let video: HTMLVideoElement | null = null;
    let videoTex: THREE.VideoTexture | null = null;
    if (item.videoUrl) {
      video = document.createElement("video");
      video.src = item.videoUrl;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "metadata";
      if (/^https?:/.test(item.videoUrl)) video.crossOrigin = "anonymous";
      videoTex = new THREE.VideoTexture(video);
      videoTex.colorSpace = THREE.SRGBColorSpace;
    }
    let posterTex: THREE.Texture | null = null;
    if (item.posterUrl) {
      const loader = new THREE.TextureLoader();
      if (/^https?:/.test(item.posterUrl)) loader.setCrossOrigin("anonymous");
      posterTex = loader.load(item.posterUrl);
      posterTex.colorSpace = THREE.SRGBColorSpace;
    }
    return { video, videoTex, posterTex };
  }, [item.videoUrl, item.posterUrl]);

  useEffect(
    () => () => {
      video?.pause();
      video?.removeAttribute("src");
      video?.load();
      videoTex?.dispose();
      posterTex?.dispose();
      geo.dispose();
      frame.dispose();
    },
    [video, videoTex, posterTex, geo, frame],
  );

  const world = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m || !mat.current) return;
    // Facing the camera? Only those panels decode video.
    m.getWorldPosition(world);
    const facing = world.z > radius * 0.15;
    const shouldPlay = Boolean(video) && controls.current.active && facing;
    if (shouldPlay !== playing.current && video) {
      playing.current = shouldPlay;
      if (shouldPlay) video.play().catch(() => {});
      else video.pause();
    }
    const map = video && video.readyState >= 2 ? videoTex : posterTex;
    if (mat.current.map !== map) {
      mat.current.map = map;
      mat.current.color.set(map ? "#ffffff" : item.accent);
      mat.current.needsUpdate = true;
    }
    const target = hover ? 1.07 : 1;
    const s = THREE.MathUtils.damp(m.scale.x, target, 10, dt);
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
            if (!dragged.current) onSelect(index);
          }}
        >
          <meshBasicMaterial ref={mat} side={THREE.DoubleSide} toneMapped={false} />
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

  // Lay panels out by their real widths so mixed 9:16 / 16:9 fit snugly.
  const { radius, angles } = useMemo(() => {
    const widths = items.map((it) => (SIZE[it.format] ?? SIZE.vertical)[0] + GAP);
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
    const { pointer } = state;
    const g = group.current;
    if (!g) return;
    const d = drag.current;
    const p = controls.current.progress;
    if (!d.down) {
      drag.current.offset += d.vel;
      drag.current.vel *= 0.94; // inertia after a flick
    }
    spin.current += dt * 0.06;
    const target = -(spin.current + d.offset + p * Math.PI * 1.25);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, target, 6, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.1 + pointer.y * 0.08 - p * 0.12, 4, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -pointer.x * 0.05, 4, dt);
    // Scroll pushes the camera into the ring. Portrait screens: pull back so
    // the whole ring fits the narrow width (the camera's FOV is vertical).
    const cam = state.camera;
    const aspect = state.size.width / state.size.height;
    const fit = THREE.MathUtils.clamp(1.05 / aspect, 1, 1.9);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, (radius + 7.5) * fit - p * 4.2, 5, dt);
    const fog = state.scene.fog as THREE.Fog | null;
    if (fog) {
      fog.near = 9 * fit;
      fog.far = 24 * fit;
    }
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 1.1 - p * 0.9 + pointer.y * 0.25, 4, dt);
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={group} position-y={-0.55}>
      {items.map((it, i) => (
        <Panel key={it.slug} item={it} angle={angles[i]} radius={radius} index={i} controls={controls} onSelect={onSelect} dragged={dragged} />
      ))}
    </group>
  );
}

export default function VideoRingScene(props: Props) {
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
        camera={{ fov: 34, position: [0, 1.1, 14], near: 0.1, far: 80 }}
        gl={{ antialias: !lite, powerPreference: "high-performance" }}
      >
        <Atmosphere color={theme.bg} near={9} far={24} />
        <Ring {...props} />
        <Sparkles count={lite ? 35 : 90} scale={[18, 9, 18]} size={2.2} speed={0.35} opacity={theme.dark ? 0.6 : 0.8} color={theme.spark} />
      </Canvas>
    </div>
  );
}
