"use client";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion/flags";

const IN_VIEW_SHARE = 0.25;

/** A short, silent, looping recording of the real app (made by scripts/record-home-clips.mjs).
 *  The still is a lazy <img> under the video (a video poster would download with the page and slow the headline);
 *  the clip only downloads and plays while it is on screen, on top of the still.
 *  Reduced motion: the poster stays, nothing plays. Decorative, so hidden from screen readers. */
export function ClipTile({ name, width, height }: { name: string; width: number; height: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion()) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { video.pause(); return; }
      // Browsers may refuse to autoplay (data saver, low power). The poster is the fallback, so there is nothing to report.
      video.play().catch(() => undefined);
    }, { threshold: IN_VIEW_SHARE });
    io.observe(video);
    return () => io.disconnect();
  }, []);
  return (
    <span className="fx-clip-wrap">
      {/* eslint-disable-next-line @next/next/no-img-element -- a plain lazy still; next/image would add a loader for one fixed size */}
      <img className="fx-clip" src={`/clips/${name}.jpg`} width={width} height={height} loading="lazy" decoding="async" alt="" />
      <video ref={ref} className="fx-clip fx-clip-video" width={width} height={height} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}>
        <source src={`/clips/${name}.mp4`} type="video/mp4" />
      </video>
    </span>
  );
}
