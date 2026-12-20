"use client";
// Decides how the signature check appears:
// - wide screen + WebGL + motion allowed: the 3D scene, loaded after first paint (never delays the search box);
// - phones under 768 px, no WebGL, or reduced motion: a still picture of the same check face, drawn once.
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { drawFront, type CheckFaceText } from "@/components/home/check3d/textures";

const CheckScene = dynamic(() => import("@/components/home/check3d/CheckScene"), { ssr: false });
const WIDE = "(min-width: 768px)";
const IDLE_TIMEOUT_MS = 1200;

type Mode = "wait" | "scene" | "still";

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

function pickMode(): Mode {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !reduced && window.matchMedia(WIDE).matches && hasWebGL() ? "scene" : "still";
}

export function CheckSlot({ text }: { text: CheckFaceText }) {
  const [mode, setMode] = useState<Mode>("wait");
  const [still, setStill] = useState<string | null>(null);

  useEffect(() => {
    // Wide screens start loading the 3D scene right away so it lands inside the load sequence;
    // phones wait for a free main thread (they only get the still picture).
    const run = () => setMode(pickMode());
    if (window.matchMedia(WIDE).matches) { run(); return; }
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 300);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (mode !== "still") return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setStill(drawFront(text).toDataURL("image/png"));
    });
    return () => { cancelled = true; };
  }, [mode, text]);

  if (mode === "scene") return <CheckScene text={text} />;
  if (mode === "still" && still) {
    // Decorative: the same total is the page's h1.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={still} alt="" className="check-still w-full" />;
  }
  return null;
}
