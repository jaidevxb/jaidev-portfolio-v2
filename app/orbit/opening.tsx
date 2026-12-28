"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useRelay } from "../editions/companion";
import "./opening.css";

let played = false;

export function Opening({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLAudioElement>(null);
  const [blocked, setBlocked] = useState(false);
  const guide = useRelay();
  const timer = useRef<number | undefined>(undefined);

  const finish = useCallback(() => {
    played = true;
    clearTimeout(timer.current);
    track.current?.pause();
    ref.current?.close();
  }, []);

  const start = useCallback(() => {
    const dialog = ref.current!;
    const audio = track.current!;
    clearTimeout(timer.current);
    if (!dialog.open) dialog.showModal();
    const animations = dialog.getAnimations({subtree:true});
    for (const animation of animations) animation.currentTime = 0;
    audio.currentTime = 0;
    // Keep play() in the gesture handler. Starting it on animationstart loses activation.
    void audio.play().then(() => {
      if (!dialog.open) return;
      setBlocked(false);
      for (const animation of animations) animation.currentTime = audio.currentTime * 1000;
    }).catch(error => {
      if (dialog.open && error.name === "NotAllowedError") setBlocked(true);
    });
    timer.current = window.setTimeout(finish, 2800);
  }, [finish]);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const audio = track.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    dialog.removeAttribute("data-pending");
    if (!played && !motion.matches && !location.hash && window.scrollY === 0) start();
    motion.addEventListener("change", finish);
    return () => {
      clearTimeout(timer.current);
      motion.removeEventListener("change", finish);
      audio.pause();
      dialog.close();
    };
  }, [start, finish]);

  return <>
    <a href="#intro" className="orbit-logo" aria-label="Jaidev B home, replay intro with sound"
      title="Replay intro with sound" onClick={event=>{
        if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
          matchMedia("(prefers-reduced-motion: reduce)").matches)return;
        event.preventDefault();
        guide.close();
        start();
      }}>{children}</a>
    <audio ref={track} src="/orbit/intro.mp3" preload="auto"/>
    <dialog
      ref={ref}
      className="orbit-opening"
      data-pending=""
      aria-label="Jaidev B introduction"
      onCancel={finish}
      onAnimationEnd={event=>{if(event.animationName==="open-curtain")finish();}}
      onClick={()=>{if(blocked)start();}}
      onKeyDown={event=>{
        if(blocked && (event.key==="Enter" || event.key===" ")){
          event.preventDefault();
          start();
        }
      }}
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
      {blocked && <span className="audio-hint">Tap anywhere for sound</span>}
    </dialog>
  </>;
}
