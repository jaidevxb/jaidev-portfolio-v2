"use client";

import { ArrowDown, AudioLines } from "lucide-react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Background, ClientWork, Closing, Reel, Summary, Tour } from "../editions/common";
import { ProjectArt } from "./project-art";
import { Companion, useRelay } from "../editions/companion";
import { Stage } from "../editions/stage";
import { projects } from "../editions/work";
import { PaperPlane } from "./paper-plane";
import { Opening } from "./opening";
import { ResumeLink } from "../resume/navigation";
import "@fontsource/dm-serif-display/latin-400-italic.css";
import "./orbit.css";

async function loadHand() {
  const [model,data]=await Promise.all([
    import("./gesture"),
    fetch("/orbit/hand.bin").then(response=>{
      if(!response.ok)throw new Error("Missing gesture data");
      return response.arrayBuffer();
    }),
  ]);
  return {build:()=>model.build(data)};
}

const scenes = [
  {id:"gesture", load:loadHand, title:"SignlinkAI", label:"A cloud of points forming a hand with tracked finger joints"},
  {id:"cascade", load:()=>import("./cascade"), title:"Cascade Sentinel", label:"A network of services with a wave of cascading failures"},
  {id:"agents", load:()=>import("./agents"), title:"Agent pipeline", label:"A glowing token passing through ten silver rings in the Pinhead workflow"},
] as const;

function Monogram() {
  return <svg viewBox="0 0 68 44" aria-hidden="true">
    <path fill="var(--ink)" d="M17 5h22l-8 23C28.3 36 23 40 14 40 5.4 40 .8 35 2.3 27L3 24h10l-.8 3.2c-.7 3.1.5 4.6 3.1 4.6 2.8 0 4.5-1.7 5.6-5L25.6 13H14.2Z"/>
    <path fill="var(--accent)" fillRule="evenodd" d="M42 5h13.4C62.6 5 66 8 66 13c0 4.3-3.2 7.4-7.5 8.6 3.4 1.4 4.7 4.1 3.6 8C60.4 36 55 39 46.6 39H30.2ZM49 12l-2.4 7h4.7c3 0 5-1.6 5-4.2 0-1.8-1.1-2.8-3.6-2.8Zm-4.7 13-2.4 7h5.9c3.6 0 5.3-2 5.3-4.3 0-1.7-1.3-2.7-3.8-2.7Z"/>
    <path fill="var(--accent)" d="M8 1C8.7 6.6 10 8 15 9 9.6 10 8.4 11.5 7 17 6.7 11.7 5.5 10 0 9 5.4 8 6.6 6.3 8 1Z"/>
  </svg>;
}

function OrbitLoader() {
  return <div className="orbit-loader" aria-hidden="true">
    <svg className="tracks" viewBox="-160 -160 320 320">
      {[-28,32,92].map(angle=><g key={angle} transform={`rotate(${angle})`}>
        <ellipse rx="132" ry="59" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 5"/>
        <circle r="4" fill="var(--accent)"/>
      </g>)}
    </svg>
    <Monogram/>
  </div>;
}

function HeroArt() {
  const params=useSearchParams();
  const current=scenes.find(s=>s.id===params.get("hero")) ?? scenes[0];
  function pick(id:string) {
    const url=new URL(window.location.href);
    url.searchParams.set("hero",id);
    window.history.replaceState(null,"",url);
  }
  return <div className="hero-art">
    <Stage key={current.id} art={current.id} load={current.load} label={`${current.label}. Drag or use arrow keys to turn.`}>
      <OrbitLoader/>
    </Stage>
    <div className="hero-picker" role="group" aria-label="Choose hero artwork">
      {scenes.map(s=><button key={s.id} aria-pressed={s.id===current.id} onClick={()=>pick(s.id)}>{s.title}</button>)}
    </div>
  </div>;
}

function Gallery() {
  const g=useRelay();
  const current=projects[g.index];
  return <main>
    <section id="intro">
      <header className="ed-head">
        <a href="#intro" className="orbit-logo" aria-label="Jaidev B home">
          <Monogram/>
        </a>
        <nav aria-label="Portfolio"><a href="#work">Work</a><a href="#background">Profile</a><ResumeLink>Résumé ↗</ResumeLink></nav>
        <a href="#connect">Contact ↗</a>
      </header>
      <Suspense fallback={<div className="hero-art"><div className="art-stage art-gesture loading"><OrbitLoader/></div></div>}>
        <HeroArt/>
      </Suspense>
      <div className="orbit-intro">
        <small>AI &amp; Software Engineer &nbsp; / &nbsp; Coimbatore</small>
        <h1>Jaidev <em>B.</em></h1>
        <p>I turn hand signs into speech and failed payments into second chances.</p>
        <div className="ed-links"><Tour/><a href="#work">View projects <ArrowDown/></a></div>
      </div>
      <div className="exhibit">
        <span>Drag to rotate</span>
        <Opening><Monogram/></Opening>
        <button onClick={()=>g.say("orbit")}><AudioLines/> Hear Sha</button>
      </div>
    </section>
    <section id="work">
      <div className="gallery-left">
        <small>Selected work / 2025–26</small>
        <h2>In <em>focus.</em></h2>
        <div className="selection">
          {projects.map((p,i)=><button key={p.id} aria-pressed={i===g.index} onClick={()=>g.select(i)}>
            <span>0{i+1}</span>{p.title}<span>↗</span>
          </button>)}
        </div>
      </div>
      <div className="projection">
        <div className="orbit-screen" key={current.id}><ProjectArt project={current}/></div>
        <Summary/>
      </div>
    </section>
    <ClientWork/><Reel/><Background/><Closing art={email => <PaperPlane email={email}/>}/>
  </main>;
}

export default function OrbitPage(){
  return <Companion><Gallery/></Companion>;
}
