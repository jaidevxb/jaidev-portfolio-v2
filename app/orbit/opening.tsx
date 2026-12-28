"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./opening.css";

let played = false;

export function Opening({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  function finish() {
    played = true;
    ref.current?.close();
  }

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    dialog.removeAttribute("data-pending");
    if (played || motion.matches || location.hash || window.scrollY > 0) return;
    dialog.showModal();
    const fallback = window.setTimeout(finish, 2800);
    motion.addEventListener("change", finish);
    return () => {
      clearTimeout(fallback);
      motion.removeEventListener("change", finish);
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="orbit-opening"
      data-pending=""
      aria-label="Jaidev B introduction"
      onCancel={() => { played = true; }}
      onAnimationEnd={event => {
        if (event.animationName === "open-curtain") finish();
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
    </dialog>
  );
}
