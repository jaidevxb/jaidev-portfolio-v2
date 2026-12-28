import { useEffect, useRef } from "react";

export function useSpeech(setSpeaking:(speaking:boolean)=>void, unavailable:()=>void) {
  const active=useRef<SpeechSynthesisUtterance|null>(null);

  function cancel() {
    if(!active.current)return;
    active.current=null;
    if(window.speechSynthesis.paused)window.speechSynthesis.resume();
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }
  useEffect(()=>()=>{
    if(active.current){
      active.current=null;
      window.speechSynthesis.cancel();
    }
  },[]);

  function speak(text:string) {
    cancel();
    if(!window.speechSynthesis || !window.SpeechSynthesisUtterance)return unavailable();
    const spoken=text.replace(/\bJaidev\b/gi,"Jai dhevv").replace(/\bCoimbatore\b/gi,"Koym buh tor");
    const utterance=new SpeechSynthesisUtterance(spoken);
    utterance.lang="en-IN";
    utterance.rate=.96;
    const voices=window.speechSynthesis.getVoices().filter(v=>v.localService && /^en\b/i.test(v.lang));
    utterance.voice=voices.find(v=>v.lang==="en-IN") ?? voices[0] ?? null;
    active.current=utterance;
    utterance.onstart=utterance.onresume=()=>{
      if(active.current===utterance)setSpeaking(true);
    };
    utterance.onend=()=>{
      if(active.current!==utterance)return;
      active.current=null;
      setSpeaking(false);
    };
    function failed(){
      if(active.current!==utterance)return;
      active.current=null;
      setSpeaking(false);
      unavailable();
    }
    utterance.onerror=failed;
    try { window.speechSynthesis.speak(utterance); } catch { failed(); }
  }
  function toggle(text:string) {
    if(!active.current)return speak(text);
    const synth=window.speechSynthesis;
    if(synth.paused){synth.resume();setSpeaking(true);}
    else {synth.pause();setSpeaking(false);}
  }
  return {speak,toggle,cancel};
}
