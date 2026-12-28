"use client";

import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Pause, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { experience, skills } from "../bio";
import { useRelay } from "./companion";
import { projects, type Project } from "./work";
import { Stage } from "./stage";
import { ResumeLink } from "../resume/navigation";
import { patterns, vessels } from "./kiln";
import "./common.css";

export function Tour() {
  const g = useRelay();
  return <button className="cta" onClick={() => g.start()}><Play fill="currentColor"/> Take the tour</button>;
}

export function Shot({project}: {project: Project}) {
  return <div className={`shot shot-${project.id}`}><Image src={project.image} alt={project.alt} fill sizes="(max-width:720px) 92vw, 55vw" unoptimized/></div>;
}

function Study({project:p}:{project:Project}) {
  const modal = useRef<HTMLDialogElement>(null);
  const guide=useRelay();
  return <>
    <button className="study-link" onClick={() => {guide.close();modal.current?.showModal();}}>Case study <ArrowUpRight/></button>
    <dialog className="study-sheet" ref={modal} aria-label={p.title} onClick={e => {if(e.target === modal.current)modal.current?.close();}}>
      <article>
        <button className="quit" aria-label="Close case study" onClick={() => modal.current?.close()}><X/></button>
        <small>{p.kind} · {p.year}</small>
        <h2>{p.title}</h2>
        <p>{p.detail}</p>
        <Shot project={p}/>
        <p>{p.result}</p>
        <small>{p.tech}</small>
        <div className="ed-links">
          {p.demo && <a href={p.demo} target="_blank" rel="noreferrer">Live demo <ArrowUpRight/></a>}
          {p.source && <a href={`https://github.com/jaidevxb/${p.source}`} target="_blank" rel="noreferrer">GitHub <ArrowUpRight/></a>}
        </div>
      </article>
    </dialog>
  </>;
}

export function Summary() {
  const guide = useRelay();
  const p = projects[guide.index];
  return <div className="summary" key={p.id} aria-live="polite">
    <small>{p.kind} &nbsp; / &nbsp; {p.year}</small>
    <h3>{p.title}</h3><p>{p.intro}</p>
    <b>{p.metric}</b>
    <div className="ed-links"><Study project={p}/><button onClick={() => guide.say(p.voice)}><AudioLines/> Listen</button></div>
  </div>;
}

const blooms = [
  {file:"tulip_bouquet",name:"Sunset tulips"},
  {file:"lilies",name:"Glowing lilies"},
  {file:"lotus_bloom",name:"Moonlit lotus"},
];

export function Reel() {
  const video=useRef<HTMLVideoElement>(null);
  const touch=useRef(0);
  const [index,setIndex]=useState(1);
  const [running,setRunning]=useState(false);
  const active=blooms[index];
  const side=(step:number)=>blooms[(index+step+blooms.length)%blooms.length];
  function select(step:number) {
    setIndex(n=>(n+step+blooms.length)%blooms.length);
  }
  useEffect(() => {
    const el=video.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer=new IntersectionObserver(([entry]) => {
      if(entry.isIntersecting) void el.play().catch(()=>{});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  },[index]);
  function preview(step:number){
    const other=side(step);
    return <button className="neighbour" onClick={()=>select(step)} aria-label={`Watch ${other.name}`}>
      <Image src={`/${other.file}.webp`} width={320} height={569} alt="" unoptimized/>
      <span>{other.name}</span>
    </button>;
  }
  return <section className="garden" id="garden" aria-label="Digital Flowers gallery">
    {preview(-1)}
    <div className="flower-player" onTouchStart={e=>touch.current=e.touches[0].clientX}
      onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current;if(Math.abs(dx)>50)select(dx<0?1:-1);}}>
      <video key={active.file} muted loop playsInline preload="none" poster={`/${active.file}.webp`} src={`/${active.file}.mp4`} ref={video}
        aria-label={active.name} onPlay={()=>setRunning(true)} onPause={()=>setRunning(false)}/>
      <button onClick={()=>running?video.current?.pause():video.current?.play()} aria-label={running?"Pause flowers":"Play flowers"}>
        {running?<Pause/>:<Play/>}
      </button>
    </div>
    <div className="garden-copy"><small>After hours &nbsp; / &nbsp; 0{index+1} of 03</small><h3>Digital <br/>Flowers</h3>
      <p>I draw flowers with thousands of tiny characters in Python.</p>
      <div className="browse">
        <button onClick={()=>select(-1)} aria-label="Previous flower"><ArrowLeft/></button>
        <span aria-live="polite">{active.name}</span>
        <button onClick={()=>select(1)} aria-label="Next flower"><ArrowRight/></button>
      </div>
      <a href="https://github.com/jaidevxb/digital-flowers">See how it grows <ArrowUpRight/></a>
    </div>
    {preview(1)}
  </section>;
}

const roles=[
  ["AWS","Student Builder Campus Leader & Group Leader"],
  ["Google Gemini","Google Student Ambassador"],
  ["HCLTech","Campus Ambassador · Founding cohort"],
  ["Coding Club","Vice President · GCT"],
  ["SJC","Website Handler · Student Journalist Council of GCT"],
  ["GCT","Placement Representative"],
  ["gSARC","Technocrat · Student Alumni Relationship Cell"],
];

function Leadership(){
  const [paused,setPaused]=useState(false);
  const viewport=useRef<HTMLDivElement>(null);
  const drag=useRef<number | null>(null);
  useEffect(()=>{
    const el=viewport.current!;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0, last=0, position=el.scrollLeft;
    const advance=(time:number)=>{
      const width=el.scrollWidth/2;
      if (last && !el.matches(":hover, :focus-visible")) {
        position=(position+width*Math.min(time-last,60)/42000)%width;
        el.scrollLeft=position;
      }
      last=time;
      frame=requestAnimationFrame(advance);
    };
    const wheel=(event:WheelEvent)=>{
      if(event.ctrlKey || Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
      const distance=event.deltaY*(event.deltaMode===1?24:1);
      const before=el.scrollLeft;
      el.scrollLeft+=distance;
      if(el.scrollLeft!==before)event.preventDefault();
    };
    function update(){
      cancelAnimationFrame(frame);
      el.removeEventListener("wheel",wheel);
      if(paused || motion.matches)el.addEventListener("wheel",wheel,{passive:false});
      else {
        last=0;position=el.scrollLeft;
        frame=requestAnimationFrame(advance);
      }
    }
    update();
    motion.addEventListener("change",update);
    return ()=>{
      cancelAnimationFrame(frame);
      el.removeEventListener("wheel",wheel);
      motion.removeEventListener("change",update);
    };
  },[paused]);
  return <section id="leadership" aria-label="Campus leadership">
    <div className="role-title"><small>Leadership &nbsp; / &nbsp; Campus &amp; community</small>
      <button onClick={()=>setPaused(!paused)} aria-label={paused?"Play leadership scroller":"Pause leadership scroller"}>
        {paused?<Play/>:<Pause/>}
      </button>
    </div>
    <div className="role-window" data-paused={paused} ref={viewport} tabIndex={0}
      role="group" aria-label="Leadership roles. Drag or use the arrow keys to browse."
      onPointerDown={e=>{
        if(e.button!==0)return;
        setPaused(true);
        if(e.pointerType==="touch")return;
        drag.current=e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        if(drag.current===null)return;
        e.currentTarget.scrollLeft+=drag.current-e.clientX;
        drag.current=e.clientX;
      }}
      onLostPointerCapture={()=>{drag.current=null;}}
      onKeyDown={e=>{
        if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
        e.preventDefault();
        setPaused(true);
        e.currentTarget.scrollLeft+=e.key==="ArrowLeft"?-240:240;
      }}>
      <div className="role-track">
        {[0,1].map(copy=><ul key={copy} aria-hidden={copy===1}>
          {roles.map(([brand,role])=><li key={brand}><strong>{brand}</strong><span>{role}</span></li>)}
        </ul>)}
      </div>
    </div>
  </section>;
}

const loadPottery = () => import("./pottery");

export function ClientWork() {
  const [piece,setPiece]=useState(0);
  const [paint,setPaint]=useState(0);
  function change(step:number){
    setPiece(i=>(i+step+vessels.length)%vessels.length);
  }
  return <section id="client">
    <div className="kiln-copy"><small>College project &nbsp; / &nbsp; Interactive design</small>
      <h2>HJ Ceramics</h2>
      <p>What started as a college project for a client turned into one of my favourite builds. I still love watching the patterns wrap around each piece as it spins.</p>
      <div className="paint-rack" role="group" aria-label="Paint pattern">
        {patterns.map(([key,name],i)=><button key={key} aria-pressed={paint===i} onClick={()=>setPaint(i)}>
          <span style={{backgroundImage:`url(/kiln/${key}.svg)`}}/>{name}
        </button>)}
      </div>
      <a href="https://hj-ceramics.vercel.app/" target="_blank" rel="noreferrer">View original project <ArrowUpRight/></a>
    </div>
    <div className="wheel">
      <small>Drag to turn &nbsp; / &nbsp; Choose a pattern</small>
      <Stage art="pottery" load={loadPottery} selection={piece} pattern={paint} label={`${vessels[piece]}, ${patterns[paint][1]}. Drag or use arrow keys to rotate.`}/>
      <div className="browse">
        <button aria-label="Previous vessel" onClick={()=>change(-1)}><ArrowLeft/></button>
        <span aria-live="polite">{vessels[piece]} · {piece+1}/{vessels.length}</span>
        <button aria-label="Next vessel" onClick={()=>change(1)}><ArrowRight/></button>
      </div>
    </div>
  </section>;
}

export function Background() {
  return <><section id="background">
    <div className="bio-intro">
      <small>About me</small>
      <h2>Jaidev B.</h2>
      <p>I’m an AI and software engineer in Coimbatore. I work on both sides of an AI product: the models and agents, and the apps and APIs people use to reach them.</p>
      <ResumeLink profile>Full résumé <ArrowUpRight/></ResumeLink>
    </div>
    <div className="ed-jobs">
      {experience.map(job => <details key={job.id} id={`job-${job.id}`}>
        <summary><span>{job.company}<small>{job.role}</small></span><span>{job.dates}</span></summary>
        <p>{job.text}</p>
        {job.id === "flyrank" && <a href="https://github.com/jaidevxb/flyrank-capstone-metering-billing">Capstone source <ArrowUpRight/></a>}
        {job.id === "covenant" && <a href="https://agentry.chat">Agentry <ArrowUpRight/></a>}
      </details>)}
      <details id="job-stack"><summary>Tools I use</summary>{skills.map(([name,text]) => <p key={name}><b>{name}</b> · {text}</p>)}</details>
    </div>
  </section><Leadership/></>;
}

const email = "jaidevcoder@gmail.com";

export function Closing({art}: {art?: (email:string)=>React.ReactNode}) {
  return <section id="connect">
    <small>Coimbatore, India &nbsp; / &nbsp; IST</small>
    <h2>Say hello.</h2>
    <div className="ed-links">
      <a href={`mailto:${email}`}>{email} <ArrowUpRight/></a>
      <a href="https://app.cal.eu/jaidev">Book a call <ArrowUpRight/></a>
    </div>
    <div className="ed-links social">
      <a href="https://github.com/jaidevxb">GitHub</a><a href="https://linkedin.com/in/jaidevb">LinkedIn</a><a href="https://x.com/Jaidevxb">X</a>
      <a href="#intro">Back up <ArrowDown style={{transform:"rotate(180deg)"}}/></a>
    </div>
    {art?.(email)}
    <p className="dedication">For Mom and Dad, who backed me before my first commit.</p>
  </section>;
}
