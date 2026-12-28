"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export function PaperPlane({ email }: { email: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
      timer.current = window.setTimeout(() => setStatus("idle"), 2400);
    } catch {
      const link = document.querySelector(`#connect a[href="mailto:${email}"]`);
      if (link) window.getSelection()?.selectAllChildren(link);
      setStatus("manual");
    }
  }

  return (
    <button className="paper-plane" onClick={copyEmail} aria-label="Copy email address">
      <svg viewBox="0 0 520 390" aria-hidden="true">
        <defs>
          <linearGradient id="paper-top" x1="0" x2="1" y1=".8" y2=".2">
            <stop stopColor="#a3a1ac"/><stop offset=".3" stopColor="#fffdf7"/>
            <stop offset=".65" stopColor="#e2e0ed"/><stop offset="1" stopColor="#fffdf7"/>
          </linearGradient>
          <linearGradient id="paper-wing" x1=".15" y1=".25" x2=".75" y2=".9">
            <stop stopColor="#777587"/><stop offset=".42" stopColor="#d2d0dd"/>
            <stop offset="1" stopColor="#fffaf8"/>
          </linearGradient>
        </defs>
        <path className="flight-path" d="M18 287 C92 382 237 333 191 263 C146 195 68 332 199 313 Q249 306 287 217"
          fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="5 9"/>
        <circle cx="18" cy="287" r="4" fill="currentColor"/>
        <path fill="currentColor" d="M115 107Q116 125 133 126Q116 128 115 145Q113 128 97 126Q113 125 115 107M453 297Q455 308 466 309Q455 311 453 322Q451 311 441 309Q451 308 453 297"/>
        <g className="glider">
          <path fill="#514f5d" d="M249 195 261 282 465 50Z"/>
          <path fill="currentColor" d="M261 282 279 208 465 50Z"/>
          <path fill="url(#paper-top)" d="M135 154 465 50 249 195Z"/>
          <path fill="url(#paper-wing)" d="M279 208 465 50 377 278Z"/>
          <path fill="#fffbf4" d="M135 154 465 50 154 154Z"/>
          <path fill="currentColor" d="M360 266 390 245 377 278Z"/>
        </g>
      </svg>
      <span aria-live="polite">
        {status === "manual" ? "Copy selected email" :
          status === "copied" ? <><Check/> Email copied</> : <><Copy/> Copy email</>}
      </span>
    </button>
  );
}
