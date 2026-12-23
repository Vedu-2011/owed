"use client";
// The 3D signature object (VEDHANTH-TASTE rule 4): a soft, satin check that floats, shows the
// typical find's amount, settles at a steady tilt, leans toward the cursor and turns a little as you scroll. Three small clay coins drift around it.
// Loaded only on wide screens with WebGL and motion allowed, after the load intro (see CheckSlot.tsx).
import { Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { drawBack, drawFront, TEX_H, TEX_W, type CheckFaceText } from "@/components/three/textures";

const WIDTH = 3.5;
const HEIGHT = (WIDTH * TEX_H) / TEX_W;
const SETTLE_SECONDS = 1.4;
const START_Y = -0.95; // comes in turned away a little…
const REST_Y = -0.3; // …and settles at a steady ~17° tilt (never edge-on)
const SCROLL_TURN = 0.3; // the most scrolling may add
const THICK = 0.045; // card thickness, so the edge catches light when it turns
const FACE_Z = THICK / 2 + 0.002;

const RIM = "#43D18F"; // a lit version of check green, for the rim light only
const COINS: { pos: [number, number, number]; color: string; size: number; speed: number; metal: number }[] = [
  { pos: [-1.7, 0.95, -0.4], color: "#0E7A4E", size: 0.3, speed: 1.3, metal: 0.35 },
  { pos: [1.4, -0.95, 0.3], color: "#E3BC6E", size: 0.22, speed: 1.7, metal: 0.55 },
  { pos: [1.35, 1.05, -0.8], color: "#E9F2EA", size: 0.24, speed: 1.1, metal: 0.1 },
];

function useFaceTexture(draw: () => HTMLCanvasElement) {
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(draw());
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [draw]);
  useEffect(() => () => tex.dispose(), [tex]); // free the GPU copy when the home page is left
  return tex;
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
    const t = Math.min(1, (state.clock.elapsedTime - born.current) / SETTLE_SECONDS);
    const settle = START_Y + (REST_Y - START_Y) * (1 - Math.pow(1 - t, 3)); // easing out
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    const targetY = settle + state.pointer.x * 0.2 + scroll * SCROLL_TURN;
    const targetX = -state.pointer.y * 0.22 + 0.12 - scroll * 0.25;
    g.rotation.y = t < 1 ? targetY : THREE.MathUtils.damp(g.rotation.y, targetY, 4, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetX, 4, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, scroll * 0.6, 4, delta);
  });

  const material = { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.42, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.18, envMapIntensity: 0.9, sheen: 0.5, sheenColor: new THREE.Color(RIM), alphaTest: 0.5, transparent: true };
  return (
    <group ref={group} rotation={[0.12, START_Y, -0.06]}>
      <RoundedBox args={[WIDTH * 0.996, HEIGHT * 0.99, THICK]} radius={0.07} smoothness={4}>
        <meshPhysicalMaterial color="#EEF3EC" roughness={0.35} clearcoat={1} clearcoatRoughness={0.2} sheen={0.6} sheenColor={new THREE.Color(RIM)} />
      </RoundedBox>
      <mesh position={[0, 0, FACE_Z]}>
        <planeGeometry args={[WIDTH, HEIGHT, 1, 1]} />
        <meshPhysicalMaterial map={front} emissiveMap={front} {...material} />
      </mesh>
      <mesh position={[0, 0, -FACE_Z]} rotation={[0, Math.PI, 0]}>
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
            <meshPhysicalMaterial color={c.color} roughness={0.3} metalness={c.metal} clearcoat={0.8} clearcoatRoughness={0.2} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function CheckScene({ text, onReady, onLost }: { text: CheckFaceText; onReady: () => void; onLost: () => void }) {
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
    <div ref={wrap} className="h-full w-full">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 5.1], fov: 38 }}
        onCreated={({ gl }) => {
          // The browser can take the 3D drawing away (low memory, driver reset): the slot then shows the still check again.
          gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
          requestAnimationFrame(() => requestAnimationFrame(() => { if (!gl.getContext().isContextLost()) onReady(); }));
        }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        eventSource={typeof document === "undefined" ? undefined : document.documentElement}
        eventPrefix="client"
        style={{ pointerEvents: "none" }}
        aria-hidden="true"
      >
        {/* A studio light box built in code (no HDR download): soft top light, warm and mint strips for the rim. */}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.2} color="#FFF6EA" position={[0, 4, 3]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={3} color={RIM} position={[5, 0, -1]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 3, 1]} />
          <Lightformer form="rect" intensity={2.4} color="#FFB98A" position={[-5, -1, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 3, 1]} />
        </Environment>
        <ambientLight intensity={0.55} color="#FFF6EA" />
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
