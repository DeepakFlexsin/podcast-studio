"use client";

/**
 * A glowing cloud of ~9k points that morphs between shapes as you scroll
 * (sphere → torus → cube lattice → helix). All morphing, noise and the
 * pointer "bulge" run in the vertex shader: one draw call, cheap on laptops.
 * Loaded lazily by <CinematicHero/>.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import "./three-console";
import { isLiteDevice, type SceneControls } from "./scene-controls";
import { useSceneTheme } from "./scene-theme";

export type MorphShape = "sphere" | "torus" | "cube" | "helix" | "wave" | "star" | "play" | "code";

/**
 * Sample points from a flat icon drawn on a 2D canvas (white = solid), then
 * give them a little depth so they read as a 3D "sculpture" of the icon.
 */
function sampleIcon(draw: (ctx: CanvasRenderingContext2D) => void, n: number, rnd: () => number) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = ctx.strokeStyle = "#fff";
  ctx.lineCap = ctx.lineJoin = "round";
  draw(ctx);
  const data = ctx.getImageData(0, 0, S, S).data;
  const pix: number[] = [];
  for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) if (data[(y * S + x) * 4 + 3] > 128) pix.push(x, y);
  const a = new Float32Array(n * 3);
  const count = pix.length / 2;
  for (let i = 0; i < n; i++) {
    // ~10% of points drift in a soft halo around the icon for depth.
    if (i % 10 === 0) {
      const th = rnd() * Math.PI * 2, r = 2.8 + rnd() * 1.4;
      a[i * 3] = Math.cos(th) * r;
      a[i * 3 + 1] = Math.sin(th) * r * 0.8;
      a[i * 3 + 2] = (rnd() - 0.5) * 2;
      continue;
    }
    const k = Math.floor(rnd() * count) * 2;
    a[i * 3] = ((pix[k] + rnd() * 2) / S - 0.5) * 5.6;
    a[i * 3 + 1] = -((pix[k + 1] + rnd() * 2) / S - 0.5) * 5.6;
    a[i * 3 + 2] = (rnd() - 0.5) * 0.7;
  }
  return a;
}

const icons: Partial<Record<MorphShape, (ctx: CanvasRenderingContext2D) => void>> = {
  // Talent & fame: a five-point star.
  star: (ctx) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 48 : 118;
      const t = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(128 + Math.cos(t) * r, 134 + Math.sin(t) * r);
    }
    ctx.closePath();
    ctx.fill();
  },
  // Video editing: a player frame with a play triangle and a timeline.
  play: (ctx) => {
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(20, 46, 216, 150, 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(106, 84);
    ctx.lineTo(166, 121);
    ctx.lineTo(106, 158);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(30, 224);
    ctx.lineTo(226, 224);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(120, 224, 13, 0, Math.PI * 2);
    ctx.fill();
  },
  // Software: </>
  code: (ctx) => {
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(72, 70);
    ctx.lineTo(24, 128);
    ctx.lineTo(72, 186);
    ctx.moveTo(150, 54);
    ctx.lineTo(106, 202);
    ctx.moveTo(184, 70);
    ctx.lineTo(232, 128);
    ctx.lineTo(184, 186);
    ctx.stroke();
  },
};

const COUNT = 9000;
const LITE_COUNT = 4500;

function shapePositions(shape: MorphShape, n: number) {
  const rnd = mulberry(shape.length * 977);
  const icon = icons[shape];
  if (icon) {
    if (typeof document === "undefined") return new Float32Array(n * 3);
    return sampleIcon(icon, n, rnd);
  }
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, z = 0;
    const t = i / n;
    switch (shape) {
      case "sphere": {
        // Fibonacci sphere: evenly spread points.
        const phi = Math.acos(1 - 2 * (i + 0.5) / n);
        const th = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 2.4;
        x = Math.cos(th) * Math.sin(phi) * r;
        y = Math.sin(th) * Math.sin(phi) * r;
        z = Math.cos(phi) * r;
        break;
      }
      case "torus": {
        const u = rnd() * Math.PI * 2;
        const v = rnd() * Math.PI * 2;
        const R = 2.2, r = 0.75;
        x = (R + r * Math.cos(v)) * Math.cos(u);
        y = r * Math.sin(v);
        z = (R + r * Math.cos(v)) * Math.sin(u);
        break;
      }
      case "cube": {
        // Points on the edges + faces of a cube: reads as a "code" lattice.
        const s = 1.8;
        const face = Math.floor(rnd() * 6);
        const p = [rnd() * 2 - 1, rnd() * 2 - 1];
        const snap = (v: number) => Math.round(v * 6) / 6;
        const q = [snap(p[0]), snap(p[1])];
        const sign = face % 2 ? 1 : -1;
        const axis = Math.floor(face / 2);
        const v3 = [0, 0, 0];
        v3[axis] = sign;
        v3[(axis + 1) % 3] = rnd() > 0.5 ? q[0] : p[0];
        v3[(axis + 2) % 3] = rnd() > 0.5 ? q[1] : p[1];
        [x, y, z] = v3.map((c) => c * s);
        break;
      }
      case "helix": {
        const strand = i % 2;
        const ang = t * Math.PI * 10 + strand * Math.PI;
        x = Math.cos(ang) * 1.3 + (rnd() - 0.5) * 0.25;
        z = Math.sin(ang) * 1.3 + (rnd() - 0.5) * 0.25;
        y = (t - 0.5) * 6;
        break;
      }
      default:
      case "wave": {
        const cols = 120;
        const gx = (i % cols) / cols - 0.5;
        const gz = Math.floor(i / cols) / (n / cols) - 0.5;
        x = gx * 9;
        z = gz * 5;
        y = Math.sin(gx * 12) * 0.35 + Math.cos(gz * 9) * 0.25;
        break;
      }
    }
    a[i * 3] = x;
    a[i * 3 + 1] = y;
    a[i * 3 + 2] = z;
  }
  return a;
}

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aSeed;
  uniform float uMix;
  uniform float uTime;
  uniform vec3 uPointer;
  uniform float uPixelRatio;
  uniform float uSize;
  varying float vGlow;
  varying float aSeedF;

  void main() {
    aSeedF = aSeed;
    // Each point leaves at a slightly different moment: a "flowing" morph.
    float m = smoothstep(aSeed * 0.35, 0.65 + aSeed * 0.35, uMix);
    vec3 p = mix(aFrom, aTo, m);
    // Mid-morph the cloud swirls outward.
    float swirl = sin(m * 3.14159);
    p += normalize(p + 0.0001) * swirl * 0.6 * aSeed;
    p += vec3(
      sin(uTime * 0.7 + aSeed * 40.0),
      cos(uTime * 0.6 + aSeed * 31.0),
      sin(uTime * 0.5 + aSeed * 23.0)
    ) * 0.04;

    vec4 world = modelMatrix * vec4(p, 1.0);
    // Pointer pushes nearby points away.
    vec3 dir = world.xyz - uPointer;
    float d = length(dir);
    float push = exp(-d * d * 0.9) * 0.9;
    world.xyz += normalize(dir + 0.0001) * push;

    vGlow = push + swirl * 0.5;
    vec4 mv = viewMatrix * world;
    gl_PointSize = (2.8 + aSeed * 3.2 + push * 6.0) * uSize * uPixelRatio * (9.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vGlow;
  varying float aSeedF;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.05, r);
    vec3 color = mix(uColorA, uColorB, clamp(vGlow + 0.35 + aSeedF * 0.4, 0.0, 1.0));
    gl_FragColor = vec4(color, alpha * 0.9);
  }
`;

function Cloud({ shapes, controls, accent, base, lite, onStage, blending }: {
  blending: THREE.Blending;
  shapes: MorphShape[];
  controls: MutableRefObject<SceneControls>;
  accent: string;
  base: string;
  lite: boolean;
  onStage?: (index: number) => void;
}) {
  const COUNT_N = lite ? LITE_COUNT : COUNT;
  const shown = useRef(-1);
  const group = useRef<THREE.Group>(null);
  const viewport = useThree((s) => s.size);
  const mouseMoved = useRef(false);
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") mouseMoved.current = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  const points = useRef<THREE.Points>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const gl = useThree((s) => s.gl);
  const stage = useRef(-1);
  const pointer3 = useMemo(() => new THREE.Vector3(99, 99, 99), []);

  const seeds = useMemo(() => {
    const r = mulberry(7);
    return new Float32Array(COUNT_N).map(() => r());
  }, [COUNT_N]);

  // This scene is client-only (loaded with ssr: false), so sampling can run during render.
  const buffers = useMemo(() => shapes.map((s) => shapePositions(s, COUNT_N)), [shapes, COUNT_N]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    if (!buffers[0]) return g;
    g.setAttribute("position", new THREE.BufferAttribute(buffers[0].slice(), 3));
    g.setAttribute("aFrom", new THREE.BufferAttribute(buffers[0].slice(), 3));
    g.setAttribute("aTo", new THREE.BufferAttribute(buffers[Math.min(1, buffers.length - 1)].slice(), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    return g;
  }, [buffers, seeds]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uMix: { value: 0 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector3(99, 99, 99) },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uSize: { value: lite ? 0.6 : 1 },
      uColorA: { value: new THREE.Color(base) },
      uColorB: { value: new THREE.Color(accent) },
    }),
    [gl, accent, base, lite],
  );

  const smooth = useRef(0);
  useFrame((state, dt) => {
    const m = mat.current;
    const pts = points.current;
    if (!m || !pts || !buffers.length) return;
    const u = m.uniforms;
    u.uTime.value += dt;

    // Scroll progress → which pair of shapes we're between, and how far.
    const segs = Math.max(1, shapes.length - 1);
    smooth.current = THREE.MathUtils.damp(smooth.current, controls.current.progress, 4, dt);
    const f = Math.min(smooth.current * segs, segs - 0.0001);
    const idx = Math.floor(f);
    if (idx !== stage.current) {
      stage.current = idx;
      (geometry.attributes.aFrom as THREE.BufferAttribute).copyArray(buffers[idx]).needsUpdate = true;
      (geometry.attributes.aTo as THREE.BufferAttribute).copyArray(buffers[Math.min(idx + 1, buffers.length - 1)]).needsUpdate = true;
    }
    u.uMix.value = shapes.length > 1 ? f - idx : 0;
    const stageNow = Math.round(f);
    if (stageNow !== shown.current) {
      shown.current = stageNow;
      onStage?.(stageNow);
    }

    // Pointer ray → plane through origin, so the bulge sits "on" the cloud.
    // Only for a real mouse that has moved: on touch screens the "pointer"
    // rests at the centre and would punch a hole in the shape.
    if (mouseMoved.current) {
      state.raycaster.setFromCamera(state.pointer, state.camera);
      state.raycaster.ray.at(state.camera.position.length(), pointer3);
    } else pointer3.set(99, 99, 99);
    u.uPointer.value.lerp(pointer3, 0.12);

    const cam = state.camera;
    // Gentle sway (not a full spin) so flat icons stay readable; the cursor tilts it.
    const t = state.clock.elapsedTime;
    pts.rotation.y = THREE.MathUtils.damp(pts.rotation.y, Math.sin(t * 0.45) * 0.35 + state.pointer.x * 0.35, 3, dt);
    pts.rotation.x = THREE.MathUtils.damp(pts.rotation.x, -state.pointer.y * 0.25 + Math.sin(t * 0.3) * 0.08, 3, dt);
    // Portrait screens: sit smaller and lower, in the gap between headline and buttons.
    const g = group.current;
    if (g) {
      // Fit the ~5.6-unit-wide sculpture inside the visible width with margin.
      const pc = cam as THREE.PerspectiveCamera;
      const visibleW = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(pc.fov / 2)) * (viewport.width / viewport.height);
      g.scale.setScalar(Math.min(1, (visibleW * 0.78) / 5.6));
      g.position.y = viewport.width < viewport.height ? -0.3 : 0;
      // Wide screens: leave room for the stage caption on the right.
      g.position.x = viewport.width >= 900 ? -0.55 : 0;
    }
    cam.position.x = THREE.MathUtils.damp(cam.position.x, state.pointer.x * 0.6, 3, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, 9 - smooth.current * 2.2, 4, dt);
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
    <points ref={points} geometry={geometry}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={blending}
      />
    </points>
    </group>
  );
}

export default function ParticleMorphScene({ shapes, controls, accent, base, className, onStage }: {
  shapes: MorphShape[];
  controls: MutableRefObject<SceneControls>;
  accent?: string;
  base?: string;
  className?: string;
  onStage?: (index: number) => void;
}) {
  const [visible, setVisible] = useState(true);
  const [lite] = useState(isLiteDevice);
  const wrap = useRef<HTMLDivElement>(null);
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
    <div ref={wrap} className={className ?? "absolute inset-0"}>
      <Canvas
        aria-hidden
        dpr={lite ? 1 : [1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ fov: 40, position: [0, 0, 9], near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
      >
        <Cloud
          shapes={shapes}
          controls={controls}
          accent={accent ?? theme.accent}
          base={base ?? theme.base}
          lite={lite}
          onStage={onStage}
          blending={theme.blending}
        />
        <Sparkles count={lite ? 30 : 70} scale={[16, 9, 10]} size={2} speed={0.3} opacity={theme.dark ? 0.5 : 0.75} color={theme.spark} />
      </Canvas>
    </div>
  );
}
