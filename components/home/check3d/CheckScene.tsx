"use client";
// The 3D signature object (VEDHANTH-TASTE rule 4): a soft, satin check that floats, flips over to show the real
// total, leans toward the cursor and turns as you scroll. Three small clay coins drift around it.
// Loaded only on wide screens with WebGL and motion allowed (see CheckSlot.tsx).
import { Float } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { drawBack, drawFront, TEX_H, TEX_W, type CheckFaceText } from "@/components/home/check3d/textures";

const WIDTH = 3.5;
const HEIGHT = (WIDTH * TEX_H) / TEX_W;
const FLIP_SECONDS = 1.2;
const RIM = "#43D18F"; // a lit version of check green, for the rim light only
const COINS: { pos: [number, number, number]; color: string; size: number; speed: number }[] = [
  { pos: [-2.05, 1.0, -0.4], color: "#0B5A3A", size: 0.3, speed: 1.3 },
  { pos: [2.0, -1.05, 0.3], color: "#B3261E", size: 0.2, speed: 1.7 },
  { pos: [1.75, 1.15, -0.8], color: "#D6E7D9", size: 0.24, speed: 1.1 },
];

function useFaceTexture(draw: () => HTMLCanvasElement) {
  return useMemo(() => {
    const tex = new THREE.CanvasTexture(draw());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [draw]);
}

function Check({ text }: { text: CheckFaceText }) {
  const group = useRef<THREE.Group>(null);
  const born = useRef<number | null>(null);
  const drawF = useMemo(() => () => drawFront(text), [text]);
  const front = useFaceTexture(drawF);
  const back = useFaceTexture(drawBack);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    born.current ??= state.clock.elapsedTime;
    const t = Math.min(1, (state.clock.elapsedTime - born.current) / FLIP_SECONDS);
    const flip = Math.PI * (1 - (1 - Math.pow(1 - t, 3))); // back → front, easing out
    const scroll = Math.min(1.5, window.scrollY / window.innerHeight);
    const targetY = flip + state.pointer.x * 0.35 + scroll * 1.1;
    const targetX = -state.pointer.y * 0.22 + 0.12 - scroll * 0.25;
    g.rotation.y = t < 1 ? targetY : THREE.MathUtils.damp(g.rotation.y, targetY, 4, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 4, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, scroll * 0.6, 4, delta);
  });

  const material = { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.32, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: new THREE.Color(RIM), alphaTest: 0.5, transparent: true };
  return (
    <group ref={group} rotation={[0.12, Math.PI, -0.06]}>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[WIDTH, HEIGHT, 1, 1]} />
        <meshPhysicalMaterial map={front} emissiveMap={front} {...material} />
      </mesh>
      <mesh position={[0, 0, -0.004]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[WIDTH, HEIGHT, 1, 1]} />
        <meshPhysicalMaterial map={back} emissiveMap={back} {...material} />
      </mesh>
    </group>
  );
}

function Coins() {
  return (
    <>
      {COINS.map((c) => (
        <Float key={c.color} speed={c.speed} rotationIntensity={1.2} floatIntensity={1.4} position={c.pos}>
          <mesh rotation={[1.1, 0.4, 0]}>
            <cylinderGeometry args={[c.size, c.size, c.size * 0.28, 48]} />
            <meshPhysicalMaterial color={c.color} roughness={0.55} clearcoat={0.5} clearcoatRoughness={0.4} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function CheckScene({ text }: { text: CheckFaceText }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Stop drawing frames while the hero is off screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="check3d-fade h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 4.9], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        eventSource={typeof document === "undefined" ? undefined : document.documentElement}
        eventPrefix="client"
        style={{ pointerEvents: "none" }}
        aria-hidden="true"
      >
        <ambientLight intensity={0.9} color="#FFF6EA" />
        <directionalLight position={[-3, 4, 5]} intensity={1.6} color="#FFF1DE" />
        <pointLight position={[3.2, -1.5, -2]} intensity={28} color={RIM} distance={12} />
        <pointLight position={[-3.5, 1.5, -2.5]} intensity={16} color={RIM} distance={12} />
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
          <Check text={text} />
        </Float>
        <Coins />
      </Canvas>
    </div>
  );
}
