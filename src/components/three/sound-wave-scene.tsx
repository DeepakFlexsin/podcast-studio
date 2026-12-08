"use client";

/**
 * Hero 3D element: a field of points rippling like a sound wave.
 * All motion runs in the vertex shader (one draw call, ~10k points), so it
 * stays at 60fps on mid-range laptops. Loaded lazily by <HeroVisual/>.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import "./three-console";
import { useSceneTheme } from "./scene-theme";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPixelRatio;
  varying float vHeight;
  varying float vFade;

  void main() {
    vec3 p = position;
    float d = length(p.xz);
    // Concentric "speaker" ripple + travelling wave + pointer bump.
    float wave = sin(d * 1.6 - uTime * 1.8) * 0.28 * exp(-d * 0.12);
    wave += sin(p.x * 0.9 + uTime * 1.2) * 0.12;
    float pd = length(p.xz - uPointer * vec2(7.0, 4.0));
    wave += exp(-pd * pd * 0.18) * 0.7;
    p.y += wave;

    vHeight = wave;
    vFade = smoothstep(9.0, 3.0, d);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.2 + wave * 3.0) * uPixelRatio * (8.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vHeight;
  varying float vFade;

  void main() {
    // Round, soft-edged points.
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.15, r) * vFade;
    vec3 color = mix(uColorA, uColorB, clamp(vHeight * 1.6 + 0.35, 0.0, 1.0));
    gl_FragColor = vec4(color, alpha);
  }
`;

function WaveField({ accent, base, blending }: { accent: string; base: string; blending: THREE.Blending }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef(new THREE.Vector2(0, 0));
  const { gl } = useThree();

  // Grid of points on the XZ plane, built once.
  const positions = useMemo(() => {
    const cols = 140;
    const rows = 70;
    const arr = new Float32Array(cols * rows * 3);
    let i = 0;
    for (let x = 0; x < cols; x++) {
      for (let z = 0; z < rows; z++) {
        arr[i++] = (x / (cols - 1) - 0.5) * 18;
        arr[i++] = 0;
        arr[i++] = (z / (rows - 1) - 0.5) * 9;
      }
    }
    return arr;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(10, 10) },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uColorA: { value: new THREE.Color(base) },
      uColorB: { value: new THREE.Color(accent) },
    }),
    [accent, base, gl],
  );

  useFrame((state, delta) => {
    if (!material.current) return;
    const u = material.current.uniforms;
    u.uTime.value += delta;
    // Ease the bump toward the pointer for a liquid feel.
    pointer.current.lerp(state.pointer, 0.06);
    u.uPointer.value.copy(pointer.current);
  });

  return (
    <points rotation={[0.55, 0, 0]} position={[0, -0.6, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={blending}
      />
    </points>
  );
}

export default function SoundWaveScene({ active, accent, base }: { active: boolean; accent: string; base: string }) {
  const theme = useSceneTheme();
  return (
    <Canvas
      // Stop rendering entirely when the hero is off-screen.
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.2, 8], fov: 45 }}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      aria-hidden
    >
      <WaveField accent={accent} base={base} blending={theme.blending} />
    </Canvas>
  );
}
