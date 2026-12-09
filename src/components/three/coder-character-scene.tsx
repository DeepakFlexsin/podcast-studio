"use client";

/**
 * "Dev", our coder mascot: a stylised 3D character built entirely in code
 * (no model files). Every joint eases toward a target pose each frame, so
 * motion is continuous: he walks up (steps driven by distance travelled, so
 * feet don't slide), slows to a stop, waves with a springy arm, talks while
 * the speech bubble types, breathes, shifts his weight, follows the cursor
 * (eyes first, then head), glances at his laptop, and hops when tapped.
 * Loaded lazily by <MeetDev/>.
 */
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import "./three-console";
import { isLiteDevice } from "./scene-controls";
import { useSceneTheme } from "./scene-theme";
import { SNIPPETS, glyphTexture, panelTexture } from "./code-textures";

export type DevControls = { active: boolean; pokes: number; talking: boolean };

const { damp, clamp } = THREE.MathUtils;
const START = new THREE.Vector2(-0.9, -4.4);
const WAVE_TIME = 2.8;
const HOP_TIME = 0.95;

type G = RefObject<THREE.Group | null>;
type V3 = [number, number, number];

/** Spring for the joints that should overshoot a little (the waving arm). */
function spring(s: { x: number; v: number }, target: number, dt: number, k = 120, c = 14) {
  s.v += ((target - s.x) * k - s.v * c) * dt;
  s.x += s.v * dt;
  return s.x;
}

function blobShadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** Hoodie body: a lathe profile (waist → chest → shoulders → collar). */
function torsoGeometry(seg: number) {
  const pts = [
    [0.16, 0], [0.178, 0.04], [0.186, 0.12], [0.19, 0.22], [0.2, 0.3], [0.212, 0.37], [0.208, 0.42], [0.185, 0.47], [0.13, 0.515], [0.075, 0.535],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, seg);
}

function Character({
  controls,
  accent,
  dark,
  lite,
  reduce,
  onArrive,
}: {
  controls: MutableRefObject<DevControls>;
  accent: string;
  dark: boolean;
  lite: boolean;
  reduce: boolean;
  onArrive: () => void;
}) {
  const seg = lite ? 18 : 32;

  const mat = useMemo(() => {
    const fabric = (color: THREE.ColorRepresentation, sheen = "#ffffff") =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.82, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(sheen) });
    return {
      skin: new THREE.MeshPhysicalMaterial({ color: "#e8b08a", roughness: 0.48, clearcoat: 0.08, emissive: "#3a1405", emissiveIntensity: 0.12 }),
      blush: new THREE.MeshStandardMaterial({ color: "#f08f80", roughness: 0.7, transparent: true, opacity: 0.35 }),
      hair: new THREE.MeshPhysicalMaterial({ color: "#2a1b14", roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color("#6b4a3a") }),
      hoodie: fabric(accent, "#ffd2c4"),
      rib: fabric(new THREE.Color(accent).multiplyScalar(0.72)),
      jeans: fabric("#2e3d68", "#7d8fc4"),
      shoe: new THREE.MeshPhysicalMaterial({ color: "#f5f5f7", roughness: 0.45, clearcoat: 0.3 }),
      sole: new THREE.MeshStandardMaterial({ color: "#d9d9de", roughness: 0.6 }),
      lace: new THREE.MeshStandardMaterial({ color: accent, roughness: 0.6 }),
      white: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.15, clearcoat: 1 }),
      iris: new THREE.MeshPhysicalMaterial({ color: "#4a2e1d", roughness: 0.2, clearcoat: 1 }),
      pupil: new THREE.MeshStandardMaterial({ color: "#0b0705", roughness: 0.1 }),
      mouth: new THREE.MeshStandardMaterial({ color: "#5a1d1d", roughness: 0.6 }),
      lip: new THREE.MeshStandardMaterial({ color: "#b2564c", roughness: 0.5 }),
      teeth: new THREE.MeshStandardMaterial({ color: "#fbfbf8", roughness: 0.3 }),
      frame: new THREE.MeshPhysicalMaterial({ color: "#15151b", roughness: 0.3, clearcoat: 1 }),
      lens: new THREE.MeshPhysicalMaterial({ color: "#cfe6ff", roughness: 0, transparent: true, opacity: 0.16, clearcoat: 1 }),
      metal: new THREE.MeshPhysicalMaterial({ color: "#c7cad3", roughness: 0.28, metalness: 0.85, clearcoat: 0.5 }),
      keys: new THREE.MeshStandardMaterial({ color: "#2b2d36", roughness: 0.7 }),
      phones: new THREE.MeshPhysicalMaterial({ color: "#1c1d24", roughness: 0.35, clearcoat: 0.6 }),
      string: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }),
    };
  }, [accent]);
  const torsoGeo = useMemo(() => torsoGeometry(seg), [seg]);
  const logo = useMemo(() => glyphTexture("</>", "#ffffff", false), []);
  const screen = useMemo(() => panelTexture(SNIPPETS[0].file, SNIPPETS[0].code, accent, lite, true).tex, [accent, lite]);
  const shadow = useMemo(() => blobShadowTexture(), []);
  useEffect(
    () => () => {
      Object.values(mat).forEach((m) => m.dispose());
      [torsoGeo, logo, screen, shadow].forEach((x) => x.dispose());
    },
    [mat, torsoGeo, logo, screen, shadow],
  );

  // Rig
  const root = useRef<THREE.Group>(null);
  const hips = useRef<THREE.Group>(null);
  const spine = useRef<THREE.Group>(null);
  const chest = useRef<THREE.Group>(null);
  const neck = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const pupils = useRef<THREE.Group>(null);
  const lids = useRef<THREE.Group>(null);
  const brows = useRef<THREE.Group>(null);
  const mouthOpen = useRef<THREE.Mesh>(null);
  const smile = useRef<THREE.Mesh>(null);
  const shR = useRef<THREE.Group>(null); // character's right arm (viewer's left): waves
  const elR = useRef<THREE.Group>(null);
  const wrR = useRef<THREE.Group>(null);
  const shL = useRef<THREE.Group>(null); // character's left arm: holds the laptop
  const elL = useRef<THREE.Group>(null);
  const hipL = useRef<THREE.Group>(null);
  const kneeL = useRef<THREE.Group>(null);
  const ankleL = useRef<THREE.Group>(null);
  const hipR = useRef<THREE.Group>(null);
  const kneeR = useRef<THREE.Group>(null);
  const ankleR = useRef<THREE.Group>(null);
  const blob = useRef<THREE.Mesh>(null);

  const st = useRef({
    started: false, arrived: false, pos: START.clone(), dir: new THREE.Vector2(), speed: 0, phase: 0, amp: 0,
    waveAt: -99, hopAt: -99, seenPokes: 0, nextWave: 0, nextGlance: 6, glanceAt: -99,
    wave: 0, raise: { x: 0, v: 0 }, look: new THREE.Vector2(), mouth: 0, blink: 0, nextBlink: 2,
  });

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const s = st.current;
    const t = state.clock.elapsedTime;
    const c = controls.current;
    if (!s.started) {
      if (!c.active) return;
      s.started = true;
      if (reduce) s.pos.set(0, 0);
    }

    /* ---- Locomotion: walk to the mark, slowing down as he arrives ---- */
    const toGo = s.pos.length();
    const targetSpeed = toGo > 0.002 ? Math.min(1.7, toGo * 1.9 + 0.12) : 0;
    s.speed = damp(s.speed, targetSpeed, 5, dt);
    if (toGo > 0.002) {
      const step = Math.min(toGo, s.speed * dt);
      s.dir.copy(s.pos).normalize();
      s.pos.addScaledVector(s.dir, -step);
      s.phase += (step / 0.62) * Math.PI; // one stride ≈ 0.62m → feet stay planted
    } else s.pos.set(0, 0);
    s.amp = damp(s.amp, clamp(s.speed / 1.2, 0, 1), 6, dt);
    if (!s.arrived && toGo < 0.02) {
      s.arrived = true;
      s.waveAt = t;
      s.nextWave = t + 10;
      onArrive();
    }

    /* ---- Events: taps (wave + hop), periodic wave, glances, blinks ---- */
    if (c.pokes !== s.seenPokes) {
      s.seenPokes = c.pokes;
      if (s.arrived) {
        s.waveAt = t;
        if (!reduce) s.hopAt = t;
        s.nextWave = t + 10;
      }
    }
    if (s.arrived && !reduce && t > s.nextWave) {
      s.waveAt = t;
      s.nextWave = t + 10 + Math.sin(t) * 2;
    }
    const waving = t - s.waveAt < WAVE_TIME;
    if (s.arrived && !waving && !c.talking && t > s.nextGlance) {
      s.glanceAt = t;
      s.nextGlance = t + 7 + Math.cos(t * 1.7) * 2;
    }
    const glancing = t - s.glanceAt < 1.6;
    if (t > s.nextBlink) {
      s.blink = 1;
      s.nextBlink = t + 2.2 + Math.abs(Math.sin(t * 3.1)) * 3;
    }
    s.blink = damp(s.blink, 0, 16, dt);

    /* ---- Hop: anticipation crouch → jump → squash → recover ---- */
    const hp = (t - s.hopAt) / HOP_TIME;
    let crouch = 0;
    let lift = 0;
    let squash = 1;
    if (hp >= 0 && hp < 1) {
      if (hp < 0.18) crouch = Math.sin((hp / 0.18) * (Math.PI / 2));
      else if (hp < 0.62) {
        const a = (hp - 0.18) / 0.44;
        lift = Math.sin(a * Math.PI) * 0.24;
        crouch = Math.max(0, 1 - a * 3);
        squash = 1 + Math.sin(a * Math.PI) * 0.04;
      } else {
        const a = (hp - 0.62) / 0.38;
        crouch = Math.sin((1 - a) * Math.PI * 0.5) * 0.6 * (1 - a);
        squash = 1 - Math.sin(a * Math.PI) * 0.035;
      }
    }

    const amp = s.amp;
    const ph = s.phase;
    const idle = 1 - amp;
    const L = 9; // default damping speed

    /* ---- Root ---- */
    const r = root.current!;
    r.position.set(s.pos.x, lift, s.pos.y);
    const heading = toGo > 0.05 ? Math.atan2(-s.pos.x, -s.pos.y) * 0.9 : state.pointer.x * 0.1;
    r.rotation.y = damp(r.rotation.y, heading, 4, dt);
    r.scale.y = damp(r.scale.y, squash, 20, dt);
    const wide = damp(r.scale.x, 1 + (1 - squash) * 0.6, 20, dt);
    r.scale.x = wide;
    r.scale.z = wide;

    /* ---- Hips: bob + sway while walking; weight shift when idle ---- */
    const h = hips.current!;
    const shift = Math.sin(t * 0.55) * idle;
    h.position.y = damp(h.position.y, 0.93 + Math.cos(ph * 2) * 0.014 * amp - crouch * 0.09 - Math.abs(shift) * 0.006, 14, dt);
    h.position.x = damp(h.position.x, Math.sin(ph) * 0.022 * amp + shift * 0.016, L, dt);
    h.rotation.z = damp(h.rotation.z, Math.sin(ph) * 0.05 * amp + shift * 0.03, L, dt);
    h.rotation.y = damp(h.rotation.y, Math.sin(ph) * 0.1 * amp, L, dt);

    /* ---- Legs ---- */
    const legPose = (hip: THREE.Group, knee: THREE.Group, ankle: THREE.Group, side: number) => {
      const p = ph + (side > 0 ? 0 : Math.PI);
      const swing = Math.sin(p) * 0.52 * amp;
      const bend = Math.max(0, Math.sin(p - 1.25)) * 0.95 * amp;
      const idleBend = Math.max(0, side * shift) * 0.09;
      hip.rotation.x = damp(hip.rotation.x, -swing - crouch * 0.55 - idleBend * 0.4, 14, dt);
      hip.rotation.z = damp(hip.rotation.z, 0.03 * side - shift * 0.02, L, dt);
      knee.rotation.x = damp(knee.rotation.x, bend + crouch * 1.05 + idleBend, 14, dt);
      ankle.rotation.x = damp(ankle.rotation.x, swing * 0.35 - bend * 0.25 - crouch * 0.5 - idleBend * 0.5, 14, dt);
    };
    legPose(hipL.current!, kneeL.current!, ankleL.current!, 1);
    legPose(hipR.current!, kneeR.current!, ankleR.current!, -1);

    /* ---- Spine & chest: counter-twist, lean, breathing ---- */
    s.wave = damp(s.wave, waving ? 1 : 0, 6, dt);
    const sp = spine.current!;
    sp.rotation.y = damp(sp.rotation.y, -Math.sin(ph) * 0.16 * amp, L, dt);
    sp.rotation.x = damp(sp.rotation.x, 0.06 * amp + crouch * 0.18 + (glancing ? 0.05 : 0), L, dt);
    sp.rotation.z = damp(sp.rotation.z, -shift * 0.025 + s.wave * 0.05, 5, dt);
    const breath = Math.sin(t * 1.7);
    chest.current!.scale.set(1 + breath * 0.008, 1 + breath * 0.012, 1 + breath * 0.016);

    /* ---- Waving arm: springs up (slight overshoot), waves from elbow + wrist ---- */
    const raise = spring(s.raise, s.wave > 0.5 ? 1 : 0, dt);
    const swingArm = Math.sin(ph) * 0.42 * amp;
    const ar = shR.current!;
    ar.rotation.z = damp(ar.rotation.z, -0.1 - raise * 2.45, 20, dt);
    ar.rotation.x = damp(ar.rotation.x, swingArm * (1 - raise) - raise * 0.25, L, dt);
    ar.rotation.y = damp(ar.rotation.y, raise * 0.35, L, dt);
    const wv = Math.sin(t * 8.5);
    const er = elR.current!;
    er.rotation.z = damp(er.rotation.z, raise * (-0.45 + wv * 0.38), 18, dt);
    er.rotation.x = damp(er.rotation.x, -0.22 * (1 - raise) - Math.abs(swingArm) * 0.4, L, dt);
    const wr = wrR.current!;
    wr.rotation.z = damp(wr.rotation.z, raise * Math.sin(t * 8.5 + 0.7) * 0.3, 18, dt);
    wr.rotation.y = damp(wr.rotation.y, raise * -0.3, L, dt);

    /* ---- Laptop arm: steady, rides the walk a little ---- */
    shL.current!.rotation.set(-0.48 - swingArm * 0.12 + breath * 0.01, 0, 0.2);
    elL.current!.rotation.x = damp(elL.current!.rotation.x, -1.28, L, dt);

    /* ---- Eyes lead, head follows (with lag) ---- */
    const lookX = glancing ? 0.55 : waving ? 0 : clamp(state.pointer.x, -1, 1);
    const lookY = glancing ? -0.8 : waving ? 0.1 : clamp(state.pointer.y, -1, 1);
    s.look.set(damp(s.look.x, lookX, 14, dt), damp(s.look.y, lookY, 14, dt));
    pupils.current!.position.set(s.look.x * 0.012, s.look.y * 0.009, 0);
    const hd = head.current!;
    const micro = Math.sin(t * 0.7) * 0.025 + Math.sin(t * 1.9) * 0.01;
    hd.rotation.y = damp(hd.rotation.y, amp > 0.3 ? 0 : s.look.x * 0.5 + micro, 3.5, dt);
    hd.rotation.x = damp(hd.rotation.x, amp > 0.3 ? 0.04 : -s.look.y * 0.22 + (glancing ? 0.25 : 0), 3.5, dt);
    hd.rotation.z = damp(hd.rotation.z, s.wave * 0.1 * Math.sin(t * 2.2) + micro * 0.5, 4, dt);
    neck.current!.rotation.x = damp(neck.current!.rotation.x, -Math.cos(ph * 2) * 0.03 * amp, L, dt);
    lids.current!.scale.y = 1 - s.blink * 0.92;

    /* ---- Face: talk, smile, brows ---- */
    const talk = c.talking ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 4.7))) : 0;
    s.mouth = damp(s.mouth, talk, 22, dt);
    mouthOpen.current!.scale.set(1 + s.wave * 0.15, 0.08 + s.mouth * 0.9, 1);
    smile.current!.scale.x = damp(smile.current!.scale.x, 1 + s.wave * 0.3, L, dt);
    brows.current!.position.y = damp(brows.current!.position.y, s.wave * 0.012 + (c.talking ? Math.abs(Math.sin(t * 3)) * 0.006 : 0), 12, dt);

    if (blob.current) {
      blob.current.position.set(s.pos.x, 0.002, s.pos.y + 0.04);
      blob.current.scale.setScalar(1 - lift * 1.4);
    }
  });

  /* ---------- Body parts ---------- */
  const sph = (rad: number, m: THREE.Material, p?: V3, sc?: V3, key?: string | number) => (
    <mesh key={key} material={m} position={p} scale={sc}>
      <sphereGeometry args={[rad, seg, seg]} />
    </mesh>
  );
  const limb = (r1: number, r2: number, len: number, m: THREE.Material, y: number) => (
    <mesh material={m} position={[0, y, 0]}>
      <cylinderGeometry args={[r1, r2, len, seg]} />
    </mesh>
  );

  const hand = (side: 1 | -1, curl: number) => (
    <group>
      {sph(0.03, mat.skin, [0, 0.005, 0])}
      <RoundedBox args={[0.07, 0.075, 0.028]} radius={0.012} smoothness={lite ? 2 : 4} position={[0, -0.04, 0]} material={mat.skin} />
      {[-0.024, -0.008, 0.008, 0.024].map((x, i) => (
        <group key={x} position={[x, -0.078, 0]} rotation-x={curl}>
          <mesh material={mat.skin} position={[0, i === 0 || i === 3 ? -0.018 : -0.022, 0]}>
            <capsuleGeometry args={[0.0085, i === 0 ? 0.03 : 0.038, 4, 8]} />
          </mesh>
        </group>
      ))}
      <group position={[0.034 * side, -0.035, 0.008]} rotation={[curl * 0.5, 0, 0.7 * side]}>
        <mesh material={mat.skin} position={[0, -0.02, 0]}>
          <capsuleGeometry args={[0.01, 0.03, 4, 8]} />
        </mesh>
      </group>
    </group>
  );

  const arm = (side: 1 | -1, sh: G, el: G, wr: G | null, curl: number, extra?: ReactNode) => (
    <group ref={sh} position={[0.235 * side, 0.43, 0]}>
      {sph(0.074, mat.hoodie)}
      {limb(0.068, 0.058, 0.26, mat.hoodie, -0.14)}
      <group ref={el} position={[0, -0.28, 0]}>
        {sph(0.058, mat.hoodie)}
        {limb(0.056, 0.05, 0.2, mat.hoodie, -0.1)}
        <mesh material={mat.rib} position={[0, -0.215, 0]}>
          <cylinderGeometry args={[0.046, 0.044, 0.04, seg]} />
        </mesh>
        <group ref={wr} position={[0, -0.24, 0]}>
          {limb(0.024, 0.026, 0.03, mat.skin, -0.005)}
          <group position={[0, -0.015, 0]}>{hand(side, curl)}</group>
        </group>
        {extra}
      </group>
    </group>
  );

  const leg = (side: 1 | -1, hip: G, knee: G, ankle: G) => (
    <group ref={hip} position={[0.098 * side, 0, 0]}>
      {sph(0.086, mat.jeans)}
      {limb(0.084, 0.064, 0.4, mat.jeans, -0.2)}
      <group ref={knee} position={[0, -0.41, 0]}>
        {sph(0.064, mat.jeans)}
        {limb(0.063, 0.06, 0.37, mat.jeans, -0.185)}
        <mesh material={mat.jeans} position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.06, 0.066, 0.04, seg]} />
        </mesh>
        <group ref={ankle} position={[0, -0.395, 0]}>
          <RoundedBox args={[0.11, 0.075, 0.23]} radius={0.034} smoothness={lite ? 2 : 4} position={[0, -0.05, 0.045]} material={mat.shoe} />
          <RoundedBox args={[0.118, 0.022, 0.245]} radius={0.01} smoothness={2} position={[0, -0.09, 0.047]} material={mat.sole} />
          <mesh material={mat.lace} position={[0, -0.012, 0.09]} rotation-x={-0.5}>
            <boxGeometry args={[0.05, 0.005, 0.07]} />
          </mesh>
        </group>
      </group>
    </group>
  );

  const laptop = (
    <group position={[0.01, -0.27, 0.05]} rotation={[1.95, -0.28, 0]}>
      <RoundedBox args={[0.36, 0.016, 0.25]} radius={0.007} smoothness={2} material={mat.metal} />
      <mesh material={mat.keys} position={[0, 0.0085, 0.02]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.32, 0.14]} />
      </mesh>
      <group position={[0, 0.008, -0.124]} rotation-x={-0.22}>
        <RoundedBox args={[0.36, 0.24, 0.01]} radius={0.007} smoothness={2} position={[0, 0.12, 0]} material={mat.metal} />
        <mesh position={[0, 0.12, 0.0056]}>
          <planeGeometry args={[0.335, 0.215]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );

  const tufts: [number, number, number, number, number, number, number][] = [
    [0.05, 0.13, 0.1, 1.5, 0.55, 0.9, -0.35],
    [-0.04, 0.15, 0.08, 1.3, 0.6, 1, 0.3],
    [0.0, 0.17, 0.02, 1.6, 0.6, 1.3, 0],
    [0.09, 0.12, -0.02, 1, 0.7, 1.2, -0.6],
    [-0.1, 0.11, 0.0, 1, 0.7, 1.2, 0.6],
    [0.0, 0.12, -0.1, 1.5, 0.8, 1, 0],
  ];

  return (
    <>
      {lite ? (
        <mesh ref={blob} rotation-x={-Math.PI / 2} position={[0, 0.002, 0]}>
          <planeGeometry args={[0.9, 0.5]} />
          <meshBasicMaterial map={shadow} transparent opacity={dark ? 0.75 : 0.4} depthWrite={false} />
        </mesh>
      ) : (
        <ContactShadows position={[0, 0.001, 0]} scale={6} far={2.2} blur={2.4} opacity={dark ? 0.75 : 0.42} resolution={512} color={dark ? "#000000" : "#3b2a22"} />
      )}

      <group ref={root} position={[START.x, 0, START.y]}>
        <group ref={hips} position={[0, 0.93, 0]}>
          {leg(1, hipL, kneeL, ankleL)}
          {leg(-1, hipR, kneeR, ankleR)}
          {sph(0.19, mat.jeans, [0, 0.03, -0.005], [1.02, 0.62, 0.78])}

          <group ref={spine} position={[0, 0.02, 0]}>
            <group ref={chest}>
              <mesh geometry={torsoGeo} material={mat.hoodie} scale={[1, 1, 0.74]} />
              <mesh material={mat.rib} position={[0, 0.02, 0]} rotation-x={Math.PI / 2} scale={[1, 0.74, 1]}>
                <torusGeometry args={[0.162, 0.026, 10, seg]} />
              </mesh>
              {/* Kangaroo pocket, logo, drawstrings, hood */}
              <mesh material={mat.rib} position={[0, 0.13, 0.13]} rotation-x={-0.08} scale={[1, 1, 0.35]}>
                <cylinderGeometry args={[0.1, 0.12, 0.11, seg, 1, false, -Math.PI / 2, Math.PI]} />
              </mesh>
              <mesh position={[0, 0.33, 0.158]} rotation-x={-0.18}>
                <planeGeometry args={[0.13, 0.065]} />
                <meshBasicMaterial map={logo} transparent toneMapped={false} />
              </mesh>
              {[-0.042, 0.042].map((x) => (
                <group key={x} position={[x, 0.47, 0.115]} rotation-x={-0.35}>
                  <mesh material={mat.string} position={[0, -0.07, 0]}>
                    <cylinderGeometry args={[0.005, 0.005, 0.14, 6]} />
                  </mesh>
                  <mesh material={mat.metal} position={[0, -0.145, 0]}>
                    <cylinderGeometry args={[0.008, 0.008, 0.016, 8]} />
                  </mesh>
                </group>
              ))}
              <mesh material={mat.rib} position={[0, 0.5, -0.06]} rotation-x={Math.PI / 2.6} scale={[1, 1, 0.8]}>
                <torusGeometry args={[0.11, 0.055, 12, seg]} />
              </mesh>

              {arm(-1, shR, elR, wrR, 0.15)}
              {arm(1, shL, elL, null, 0.9, laptop)}

              {/* Neck, headphones, head */}
              <group ref={neck} position={[0, 0.53, 0]}>
                {limb(0.052, 0.058, 0.1, mat.skin, 0.03)}
                <mesh material={mat.phones} position={[0, 0.03, 0.01]} rotation-x={Math.PI / 2.2}>
                  <torusGeometry args={[0.1, 0.014, 8, seg]} />
                </mesh>
                {[-1, 1].map((sd) => sph(0.048, mat.phones, [0.095 * sd, 0.02, 0.06], [0.5, 1, 1], sd))}

                <group ref={head} position={[0, 0.235, 0]}>
                  {/* Skull + softer jaw/cheeks, blush, ears, nose */}
                  {sph(0.162, mat.skin, [0, 0, 0], [0.96, 1.05, 1])}
                  {sph(0.135, mat.skin, [0, -0.06, 0.03], [1, 0.82, 0.95])}
                  {[-1, 1].map((sd) => sph(0.028, mat.blush, [0.088 * sd, -0.045, 0.125], [1.2, 0.8, 0.5], `b${sd}`))}
                  {[-1, 1].map((sd) => sph(0.036, mat.skin, [0.157 * sd, -0.01, -0.005], [0.45, 1, 0.75], `e${sd}`))}
                  {sph(0.024, mat.skin, [0, -0.035, 0.16], [0.85, 0.95, 1.05])}

                  {/* Hair: cap + tousled tufts + sideburns */}
                  <mesh material={mat.hair} position={[0, 0.02, -0.01]} rotation-x={-0.38} scale={[1.03, 1.05, 1.06]}>
                    <sphereGeometry args={[0.166, seg, seg, 0, Math.PI * 2, 0, Math.PI * 0.53]} />
                  </mesh>
                  {tufts.map(([x, y, z, sx, sy, sz, rz], i) => (
                    <mesh key={i} material={mat.hair} position={[x, y, z]} rotation-z={rz} scale={[sx, sy, sz]}>
                      <sphereGeometry args={[0.07, seg, seg]} />
                    </mesh>
                  ))}
                  {[-1, 1].map((sd) => sph(0.05, mat.hair, [0.148 * sd, 0.03, 0.03], [0.25, 1, 0.6], `s${sd}`))}

                  {/* Eyes: whites (blink via lids group), irises + pupils track the cursor */}
                  <group ref={lids} position={[0, 0.018, 0.135]}>
                    {[-1, 1].map((sd) => sph(0.03, mat.white, [0.056 * sd, 0, 0], [1, 1.08, 0.6], `w${sd}`))}
                    <group ref={pupils}>
                      {[-1, 1].map((sd) => (
                        <group key={sd} position={[0.056 * sd, -0.002, 0.014]}>
                          {sph(0.017, mat.iris, [0, 0, 0], [1, 1, 0.6])}
                          {sph(0.009, mat.pupil, [0, 0, 0.007], [1, 1, 0.5])}
                          {sph(0.004, mat.white, [0.006, 0.007, 0.012])}
                        </group>
                      ))}
                    </group>
                  </group>
                  <group ref={brows}>
                    {[-1, 1].map((sd) => (
                      <mesh key={sd} material={mat.hair} position={[0.058 * sd, 0.072, 0.148]} rotation={[0, 0, Math.PI / 2 - 0.12 * sd]}>
                        <capsuleGeometry args={[0.007, 0.04, 4, 8]} />
                      </mesh>
                    ))}
                  </group>

                  {/* Mouth: smile line + an opening that moves when he talks */}
                  <mesh ref={smile} material={mat.lip} position={[0, -0.078, 0.148]} rotation-z={Math.PI}>
                    <torusGeometry args={[0.032, 0.006, 8, 20, Math.PI]} />
                  </mesh>
                  <mesh ref={mouthOpen} material={mat.mouth} position={[0, -0.09, 0.15]} scale={[1, 0.1, 1]}>
                    <sphereGeometry args={[0.024, 16, 16]} />
                  </mesh>
                  {sph(0.012, mat.teeth, [0, -0.078, 0.16], [1.6, 0.4, 0.5])}

                  {/* Glasses */}
                  {[-1, 1].map((sd) => (
                    <group key={sd} position={[0.057 * sd, 0.016, 0.163]}>
                      <mesh material={mat.frame}>
                        <torusGeometry args={[0.043, 0.0055, 8, seg]} />
                      </mesh>
                      <mesh material={mat.lens}>
                        <circleGeometry args={[0.042, seg]} />
                      </mesh>
                    </group>
                  ))}
                  <mesh material={mat.frame} position={[0, 0.022, 0.167]} rotation-z={Math.PI / 2}>
                    <cylinderGeometry args={[0.0045, 0.0045, 0.03, 6]} />
                  </mesh>
                  {[-1, 1].map((sd) => (
                    <mesh key={sd} material={mat.frame} position={[0.128 * sd, 0.02, 0.085]} rotation={[Math.PI / 2, 0, 0.42 * sd]}>
                      <cylinderGeometry args={[0.0045, 0.0045, 0.16, 6]} />
                    </mesh>
                  ))}
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

/** Floating code windows + symbols behind the character. */
function Backdrop({ accent, dark, lite }: { accent: string; dark: boolean; lite: boolean }) {
  const items = useMemo(
    () =>
      [
        { i: 1, pos: [-1.35, 1.55, -1.6] as V3, rot: [0, 0.35, -0.04] as V3, s: 0.95 },
        { i: 6, pos: [1.4, 1.75, -1.9] as V3, rot: [0, -0.4, 0.05] as V3, s: 1.05 },
        { i: 3, pos: [1.25, 0.65, -1.2] as V3, rot: [0, -0.3, -0.03] as V3, s: 0.75 },
      ].map((p) => ({ ...p, ...panelTexture(SNIPPETS[p.i].file, SNIPPETS[p.i].code, accent, lite, dark) })),
    [accent, dark, lite],
  );
  const glyphs = useMemo(
    () =>
      ["</>", "{ }", "=>", "( )", "&&"].map((g, i) => ({
        tex: glyphTexture(g, i % 2 ? accent : dark ? "#82aaff" : "#2f6fe4", dark),
        pos: ([[-1.7, 0.6, -0.8], [-0.7, 2.05, -1.4], [0.6, 2.15, -1.1], [1.85, 1.15, -0.9], [-1.1, 1.0, -0.5]] as V3[])[i],
      })),
    [accent, dark],
  );
  useEffect(() => () => [...items.map((p) => p.tex), ...glyphs.map((g) => g.tex)].forEach((t) => t.dispose()), [items, glyphs]);

  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current?.children.forEach((c, i) => {
      c.position.y = (c.userData.y as number) + Math.sin(t * 0.8 + i) * 0.05;
    });
  });

  return (
    <group ref={group}>
      {items.map((p) => (
        <mesh key={p.i} position={p.pos} rotation={p.rot} userData={{ y: p.pos[1] }} scale={p.s}>
          <planeGeometry args={[0.62 * p.aspect, 0.62]} />
          <meshBasicMaterial map={p.tex} transparent opacity={dark ? 0.85 : 0.95} toneMapped={false} />
        </mesh>
      ))}
      {glyphs.map((g, i) => (
        <sprite key={i} position={g.pos} userData={{ y: g.pos[1] }} scale={[0.36, 0.18, 1]}>
          <spriteMaterial map={g.tex} transparent depthWrite={false} toneMapped={false} blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending} />
        </sprite>
      ))}
    </group>
  );
}

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export default function CoderCharacterScene({
  controls,
  accent = "#ff5a36",
  reduce = false,
  onArrive,
}: {
  controls: MutableRefObject<DevControls>;
  accent?: string;
  reduce?: boolean;
  onArrive: () => void;
}) {
  const [lite] = useState(isLiteDevice);
  const [webgl] = useState(canUseWebGL);
  const [visible, setVisible] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const theme = useSceneTheme();

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        controls.current.active = e.isIntersecting;
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [controls]);

  useEffect(() => {
    if (!webgl) onArrive();
  }, [webgl, onArrive]);

  return (
    <div ref={wrap} className="absolute inset-0">
      {webgl ? (
        <Canvas
          aria-hidden
          dpr={lite ? [1, 1.5] : [1, 2]}
          frameloop={visible ? "always" : "never"}
          gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: theme.dark ? 1 : 1.08 }}
          camera={{ fov: 30, position: [0, 1.25, 4.6], near: 0.1, far: 30 }}
          onCreated={({ camera }) => camera.lookAt(0, 1.05, 0)}
        >
          {/* Studio lighting built locally (no HDR download): soft key, fill, brand-coloured rim. */}
          <Environment resolution={lite ? 64 : 128} frames={1}>
            <Lightformer form="rect" intensity={2.2} position={[2, 3, 4]} scale={[4, 3, 1]} />
            <Lightformer form="rect" intensity={0.8} position={[-4, 1, 2]} scale={[3, 4, 1]} />
            <Lightformer form="ring" intensity={1.6} color={accent} position={[-2, 2, -4]} scale={2} />
            <Lightformer form="rect" intensity={0.6} color={theme.dark ? "#8fa7ff" : "#ffffff"} position={[0, -2, 1]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
          </Environment>
          <hemisphereLight args={[theme.dark ? "#c9d4ff" : "#ffffff", theme.dark ? "#2a1a14" : "#eadccf", theme.dark ? 0.55 : 0.8]} />
          <directionalLight position={[2.5, 4, 4]} intensity={theme.dark ? 1.5 : 1.7} />
          <directionalLight position={[-3, 2.5, -2.5]} intensity={theme.dark ? 2.4 : 1} color={accent} />
          <pointLight position={[0.3, 1.25, 0.9]} intensity={0.5} distance={1.4} color={theme.dark ? "#7aa2ff" : "#ffffff"} />
          <Backdrop accent={accent} dark={theme.dark} lite={lite} />
          <Character controls={controls} accent={accent} dark={theme.dark} lite={lite} reduce={reduce} onArrive={onArrive} />
        </Canvas>
      ) : (
        <div className="flex h-full items-center justify-center text-[9rem]" aria-hidden>
          👨‍💻
        </div>
      )}
    </div>
  );
}
