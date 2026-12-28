"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./opening.css";

let played = false;

export function Opening({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLAudioElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const audio = track.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    dialog.removeAttribute("data-pending");
    if (played || motion.matches || location.hash || window.scrollY > 0) return;

    dialog.showModal();
    const curtain = dialog.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === "open-curtain");
    const elapsed = () => Number(curtain?.currentTime ?? 0) / 1000;
    const finish = () => {
      played = true;
      audio.pause();
      dialog.close();
    };
    const play = () => {
      if (!dialog.open || !audio.paused || audio.ended) return;
      audio.currentTime = elapsed();
      // Some browsers require a tap before the first audible playback.
      void audio.play().catch(() => {});
    };
    audio.onplaying = () => {
      if (!dialog.open) audio.pause();
      else if (Math.abs(audio.currentTime - elapsed()) > .045) audio.currentTime = elapsed();
    };
    const start = (event: AnimationEvent) => {
      if (event.animationName === "open-curtain") play();
    };
    dialog.addEventListener("animationstart", start);
    if (elapsed() > 0) play();
    dialog.addEventListener("click", play);
    dialog.addEventListener("cancel", finish);
    curtain?.addEventListener("finish", finish);
    const fallback = window.setTimeout(finish, 2800);
    motion.addEventListener("change", finish);
    return () => {
      clearTimeout(fallback);
      dialog.removeEventListener("animationstart", start);
      dialog.removeEventListener("click", play);
      dialog.removeEventListener("cancel", finish);
      curtain?.removeEventListener("finish", finish);
      motion.removeEventListener("change", finish);
      audio.onplaying = null;
      audio.pause();
      dialog.close();
    };
  }, []);

  return <>
    <audio ref={track} src="/orbit/intro.mp3" preload="auto"/>
    <dialog
      ref={ref}
      className="orbit-opening"
      data-pending=""
      aria-label="Jaidev B introduction"
    >
      <div className="opening-field" aria-hidden="true">
        <svg viewBox="-300 -300 600 600" className="opening-rings">
          {[-36, 0, 36].map(angle => (
            <g key={angle} transform={`rotate(${angle})`}>
              <ellipse rx="274" ry="116" pathLength="1"/>
              <circle r="5"/>
            </g>
          ))}
        </svg>
        <div className="opening-mark">{children}</div>
      </div>
      <span className="opening-title">Jaidev B <i>/</i> AI &amp; Software</span>
    </dialog>
  </>;
}
