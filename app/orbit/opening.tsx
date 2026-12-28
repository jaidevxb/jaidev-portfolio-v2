"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useRelay } from "../editions/companion";
import "./opening.css";

let played = false;
const preference="orbit.intro.muted";

function rememberMute(muted:boolean) {
  try { localStorage.setItem(preference,String(muted)); } catch { /* Storage is optional. */ }
}

export function Opening({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLAudioElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [audible,setAudible]=useState(false);
  const guide=useRelay();

  const finish=useCallback(()=>{
    played = true;
    clearTimeout(timer.current);
    track.current?.pause();
    ref.current?.close();
  },[]);

  const start=useCallback((sound:boolean)=>{
    const dialog=ref.current!;
    const audio=track.current!;
    clearTimeout(timer.current);
    dialog.showModal();
    const curtain=dialog.getAnimations().find(a=>a instanceof CSSAnimation && a.animationName==="open-curtain");
    audio.currentTime=0;
    audio.onplaying=()=>{
      if(!dialog.open){audio.pause();return;}
      const elapsed=Number(curtain?.currentTime ?? 0)/1000;
      if(Math.abs(audio.currentTime-elapsed)>.045)audio.currentTime=elapsed;
      setAudible(true);
    };
    // Autoplay may be blocked. Keep the animation running either way.
    if(sound)audio.play().catch(()=>setAudible(false));
    timer.current=window.setTimeout(finish,2800);
  },[finish]);

  function toggleSound(){
    rememberMute(audible);
    if(audible)track.current?.pause();
    else void track.current?.play().catch(()=>setAudible(false));
  }

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const audio = track.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    dialog.removeAttribute("data-pending");
    if (!played && !motion.matches && !location.hash && window.scrollY === 0) {
      let sound=true;
      try { sound=localStorage.getItem(preference)!=="true"; } catch { /* Storage is optional. */ }
      start(sound);
    }
    motion.addEventListener("change", finish);
    return () => {
      clearTimeout(timer.current);
      motion.removeEventListener("change", finish);
      audio.onplaying=null;
      audio.pause();
      dialog.close();
    };
  }, [finish,start]);

  return <>
    <audio ref={track} src="/orbit/intro.mp3" preload="auto" onPause={()=>setAudible(false)}/>
    <button className="replay-intro" onClick={()=>{
      guide.close();
      rememberMute(false);
      start(true);
    }}><RotateCcw/> Intro with sound</button>
    <dialog
      ref={ref}
      className="orbit-opening"
      data-pending=""
      aria-label="Jaidev B introduction"
      onCancel={finish}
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
      <button className="opening-audio" aria-label={audible?"Mute intro":"Enable intro sound"} onClick={toggleSound}>
        {audible?<Volume2/>:<VolumeX/>}
      </button>
    </dialog>
  </>;
}
