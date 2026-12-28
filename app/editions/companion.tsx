"use client";

import { ArrowLeft, ArrowRight, ArrowUp, Mic, Pause, Play, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type RefObject } from "react";
import { identify, locationFor, note } from "./notes";
import { ResumeLink } from "../resume/navigation";
import { projects } from "./work";
import { historyLimit, readTurns, subject, type Turn } from "../relay/conversation";
import { useSpeech } from "./speech";
import "./companion.css";

const memoryKey="sha.chat.v1";

function loadHistory() {
  try { return readTurns(JSON.parse(sessionStorage.getItem(memoryKey) ?? "[]")); }
  catch { return []; }
}

type SpeechInput = {
  lang: string; start(): void; abort(): void;
  onresult(event: {results: {transcript:string}[][]}): void;
  onerror(): void; onend(): void;
};
type Browser = Window & { SpeechRecognition?: new () => SpeechInput; webkitSpeechRecognition?: new () => SpeechInput };

function useConcierge(player:RefObject<HTMLAudioElement|null>, field:RefObject<HTMLInputElement|null>) {
  const tour = ["orbit","reclaim","offline","outage","station","stepup","journey","goodbye"];
  const [index, setIndex] = useState(0);
  const [clip, setClip] = useState("");
  const [stop, setStop] = useState(-1);
  const [speaking, setSpeaking] = useState(false);
  const [generated,setGenerated]=useState("");
  const [history,setHistory]=useState<Turn[]>([]);
  const [latest,setLatest]=useState(false);
  const context=useRef<string | undefined>(undefined);
  const [muted, setMuted] = useState(false);
  const [status, setStatus] = useState("");
  const speech=useSpeech(setSpeaking,()=>setStatus("Voice unavailable. You can still read the answer above."));
  const [open, setOpen] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const microphone = useRef<SpeechInput | null>(null);

  function reset() {
    abort.current?.abort();
    speech.cancel();
    const mic = microphone.current;
    microphone.current = null;
    mic?.abort();
    player.current?.pause();
    setSpeaking(false);
    setGenerated("");
    setLatest(false);
    setStatus("");
    setClip("");
    setStop(-1);
  }
  function close() { reset(); setOpen(false); }
  function ask() {
    reset();
    if(!history.length)setHistory(loadHistory());
    setOpen(true);
    requestAnimationFrame(() => field.current?.focus({preventScroll:true}));
  }
  function play() {
    setStatus("");
    player.current?.play().catch(err => {
      if (err.name !== "AbortError") setStatus("Tap play to hear the answer.");
    });
  }
  function remember(turns:Turn[]){
    setHistory(turns);
    try {
      if(turns.length)sessionStorage.setItem(memoryKey,JSON.stringify(turns));
      else sessionStorage.removeItem(memoryKey);
    } catch { /* Private browsing may only allow in-memory history. */ }
  }
  function clear() {
    reset();
    context.current=undefined;
    remember([]);
    field.current?.form?.reset();
    field.current?.focus({preventScroll:true});
  }
  function say(id: string, step = -1, text?:string, question?:string) {
    reset();
    setOpen(true);
    setStop(step);
    setClip(id);
    if(question){
      remember([...history,{question,id,answer:text ?? note(id).text}].slice(-historyLimit));
      setLatest(true);
    }
    if(!["greeting","unknown","clarify","purpose"].includes(id))context.current=subject(id);
    const location = locationFor(id);
    if (location) {
      if (location.index !== undefined) setIndex(location.index);
      const target = document.getElementById(location.section);
      target?.scrollIntoView({block:"start"});
      if (location.section === "background") {
        const job = ["meter","retries","quota","testing"].includes(id) ? "flyrank" :
          ["agentry","billing","media","journey","review","teams","chat","now"].includes(id) ? "covenant" : id;
        const details = document.getElementById(`job-${job}`);
        if (details instanceof HTMLDetailsElement) details.open = true;
      }
    }
    if(text){
      setGenerated(text);
      if(!muted)speech.speak(text);
    }else{
      player.current!.setAttribute("src",note(id).src);
      play();
    }
  }
  function start(step = 0) {
    if (!tour[step]) return close();
    say(tour[step],step);
  }
  function select(n: number) {
    if (stop >= 0) close();
    const next=(n + projects.length) % projects.length;
    setIndex(next);
    context.current=projects[next].voice;
  }
  async function submit(value: string) {
    const q = value.trim().slice(0,300);
    if (!q) return;
    reset();
    field.current?.form?.reset();
    if (/^(start|play|show me|take me on)?\s*(the |a )?tour\b/i.test(q)) return start();
    const request = new AbortController();
    abort.current = request;
    setStatus("Looking through Jaidev’s notes…");
    try {
      const {id,text} = await identify(q,history,context.current,request.signal);
      if (!request.signal.aborted) say(id,-1,text,q);
    } catch {
      if (!request.signal.aborted) setStatus("I can’t search right now. Try a project name or a quick question below.");
    }
  }
  function listen() {
    const listening = microphone.current;
    reset();
    if (listening) return;
    const browser = window as Browser;
    const Speech = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    if (!Speech) return setStatus("Voice input isn’t available in this browser. Type below instead.");
    const mic = new Speech();
    microphone.current = mic;
    mic.lang = "en-IN";
    setStatus("Listening…");
    mic.onresult = event => {
      if (microphone.current !== mic) return;
      microphone.current = null;
      void submit(event.results[0][0].transcript);
    };
    mic.onend = mic.onerror = () => {
      if (microphone.current !== mic) return;
      microphone.current = null;
      setStatus("I didn’t catch that. Check microphone access or type below.");
    };
    try { mic.start(); } catch { mic.onerror(); }
  }
  useEffect(() => () => {
    abort.current?.abort();
    microphone.current?.abort();
  }, []);
  function toggle() {
    if(generated){
      setStatus("");
      if(muted)setMuted(false);
      speech.toggle(generated);
    }else if(speaking)player.current?.pause();
    else play();
  }
  function mute(){
    if(generated){
      setStatus("");
      if(muted)speech.speak(generated);
      else speech.cancel();
    }
    setMuted(!muted);
  }
  function send() { return submit(field.current!.value); }
  return { index, select, open, ask, start, close, speaking, say, listen, submit, toggle, send,
    clip, status, muted, mute, setSpeaking, stop, length:tour.length, history, latest, generated, clear };
}

type Concierge = ReturnType<typeof useConcierge>;
const Context = createContext<Concierge | null>(null);
export const useRelay = () => useContext(Context)!;

export function Face({active = false}: {active?:boolean}) {
  return <span className={`small-face${active?" talking":""}`} aria-hidden="true"><span/><span/><b/></span>;
}

function Controls({field}:{field:RefObject<HTMLInputElement|null>}) {
  const g = useRelay();
  const touring = g.stop !== -1;
  const transcript=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=transcript.current;
    if(!el)return;
    const scrollToLatest=()=>{el.scrollTop=el.scrollHeight;};
    scrollToLatest();
    const observer=new ResizeObserver(scrollToLatest);
    observer.observe(el);
    return ()=>observer.disconnect();
  },[g.open,g.history,g.status,g.clip]);
  useEffect(() => {
    if (!g.open) return;
    const interrupt = (e:Event) => {
      if (touring && !(e.target as Element)?.closest?.(".concierge")) g.close();
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") g.close(); };
    window.addEventListener("keydown",key);
    window.addEventListener("wheel",interrupt,{passive:true});
    window.addEventListener("touchmove",interrupt,{passive:true});
    return () => {
      window.removeEventListener("keydown",key);
      window.removeEventListener("wheel",interrupt);
      window.removeEventListener("touchmove",interrupt);
    };
  },[g, touring]);
  return <>
    {!g.open ? <button className="call-relay" onClick={g.ask} aria-label="Ask Sha"><Face/> Ask Sha</button> :
      <aside className={`concierge${touring?" guided":""}`} aria-label="Sha assistant">
        <div className="console-row">
          <Face active={g.speaking}/><strong>Sha</strong>
          {touring && <small>{g.stop+1}/{g.length}</small>}
          {!touring && g.history.length>0 && <button aria-label="Clear conversation" title="Clear conversation" onClick={g.clear}><Trash2/></button>}
          {g.clip && <button aria-label={g.speaking?"Pause":"Play"} onClick={g.toggle}>{g.speaking?<Pause/>:<Play/>}</button>}
          <button aria-label={g.muted?"Unmute":"Mute"} onClick={g.mute}>{g.muted?<VolumeX/>:<Volume2/>}</button>
          <button aria-label="Close assistant" onClick={g.close}><X/></button>
        </div>
        {touring ? <p aria-live="polite">{g.status || note(g.clip).text}</p> :
          <div ref={transcript} className="sha-conversation" role="log" aria-label="Conversation with Sha">
            {g.history.map((turn,i)=><div key={`${i}-${turn.question}`}>
              <p className="sha-question">{turn.question}</p>
              <p>{turn.answer}</p>
            </div>)}
            {g.status && <p role="status">{g.status}</p>}
            {!g.status && !g.latest && (g.clip || !g.history.length) && <p>{g.generated || note(g.clip || "sha").text}</p>}
          </div>}
        {touring ? <div className="console-row">
          <button aria-label="Previous stop" disabled={!g.stop} onClick={() => g.start(g.stop-1)}><ArrowLeft/></button>
          <button onClick={g.ask}>Ask a question</button>
          <button aria-label="Next stop" onClick={() => g.start(g.stop+1)}><ArrowRight/></button>
        </div> : <>
          <div className="quick-asks">
            {g.clip === "resume" && <ResumeLink>Open résumé</ResumeLink>}
            {["unknown","clarify","purpose","greeting"].includes(g.clip) && ["Projects","Work history","How does Sha work?"].map(q=>
              <button key={q} onClick={()=>g.submit(q)}>{q}</button>)}
            {!g.clip && !g.history.length && ["What did he ship?","Which AI assistant did he use?","Why Antarctica?"].map(q => <button key={q} onClick={() => g.submit(q)}>{q}</button>)}
            <button onClick={() => g.start()}>Play tour</button>
          </div>
          <form onSubmit={e => {e.preventDefault(); void g.send();}}>
            <button type="button" aria-label="Microphone" onClick={g.listen}><Mic/></button>
            <input ref={field} aria-label="Question" placeholder="Ask about Jaidev…" required maxLength={300}/>
            <button aria-label="Send"><ArrowUp/></button>
          </form>
        </>}
      </aside>}
  </>;
}

export function Companion({children}:{children:React.ReactNode}) {
  const player = useRef<HTMLAudioElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const guide = useConcierge(player,field);
  return <Context.Provider value={guide}>
    <div className="edition orbit" data-speaking={guide.speaking} data-guided={guide.stop >= 0}>
      {children}
      <audio ref={player} muted={guide.muted}
        onPlaying={e => { if (!guide.generated && !e.currentTarget.paused) guide.setSpeaking(true); }}
        onPause={e => { if (!guide.generated && e.currentTarget.paused) guide.setSpeaking(false); }}
        onEnded={e => {
          if (guide.generated || !e.currentTarget.ended) return;
          guide.setSpeaking(false);
          if (guide.stop !== -1) guide.start(guide.stop+1);
        }} />
      <Controls field={field}/>
    </div>
  </Context.Provider>;
}
