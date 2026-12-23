"use client";
// The signature object: the uncashed check.
// - Everyone first gets the still check (plain HTML drawn by the server: no script, no download, never stale).
// - Wide screen + WebGL + motion allowed: after the load intro, on a free moment, the live 3D check loads and takes
//   the still's place. It turns in and settles at a steady tilt.
// Decorative: it shows one typical find, which the page lists in text further down, so it is hidden from screen readers.
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { SceneBoundary } from "@/components/three/SceneBoundary";
import type { CheckFaceText } from "@/components/three/textures";
import { INTRO_DONE_EVENT, introIsDone, prefersReducedMotion } from "@/lib/motion/flags";

const CheckScene = dynamic(() => import("@/components/three/CheckScene"), { ssr: false });
const WIDE = "(min-width: 768px)";
const IDLE_TIMEOUT_MS = 1500;

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function CheckSlot({ text }: { text: CheckFaceText }) {
  const [load, setLoad] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia(WIDE).matches || !hasWebGL()) return;
    let idle = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => setLoad(true), { timeout: IDLE_TIMEOUT_MS });
      else timer = setTimeout(() => setLoad(true), 200);
    };
    if (introIsDone()) start();
    else window.addEventListener(INTRO_DONE_EVENT, start, { once: true });
    return () => {
      window.removeEventListener(INTRO_DONE_EVENT, start);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const backToStill = () => { setLive(false); setLoad(false); };

  return (
    <div className="fx-check" data-live={live ? "true" : undefined} aria-hidden="true">
      <div className="fx-check-still" data-intro="check">
        <span className="fx-check-issuer">{text.issuer}</span>
        <span className="fx-check-amount">{text.amount}</span>
        <span className="fx-check-payee">{text.payee}</span>
      </div>
      {load ? (
        <SceneBoundary onError={backToStill}>
          <div className="fx-check-live"><CheckScene text={text} onReady={() => setLive(true)} onLost={backToStill} /></div>
        </SceneBoundary>
      ) : null}
    </div>
  );
}
