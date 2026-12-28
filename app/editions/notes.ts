import { unknown } from "../relay/script.json";
import { knownAnswer, library } from "../relay/questions";
import { lastTopic, localReply, quickAnswer, topics, type Reply, type Turn } from "../relay/conversation";
import lines from "./lines.json";
import { projects } from "./work";

export const prompts = {
  reclaim: ["payments that failed", "revenue recovery agent", "Reclaim Razorpay Buildathon", "retrying cards"],
  station: ["HIMSHAKTI", "Antarctica research station fuel simulation", "energy management dashboard", "electrical engineering project"],
  flowers: ["digital flower art", "creative coding visuals", "animation and graphics"],
  meter: ["metering engine", "FlyRank capstone", "what happens with duplicate transactions"],
};

export function note(id: string) {
  const custom = Object.hasOwn(lines,id);
  const entry = library.find(item => item.id === id);
  return {
    id,
    text: custom ? lines[id as keyof typeof lines] : entry?.line ?? unknown,
    src: custom ? `/voice/editions/${id}.mp3` : `/voice/${entry?.id ?? "unknown"}.mp3`,
  };
}

export async function identify(question:string,history:Turn[],context:string|undefined,signal:AbortSignal):Promise<Reply> {
  const topic=context ?? lastTopic(history);
  let reply=quickAnswer(question,topic);
  if(!reply) {
    try {
      const response=await fetch("/api/relay",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({question,history,topic,edition:true}),
        signal:AbortSignal.any([signal,AbortSignal.timeout(18000)]),
      });
      if(response.ok){
        const result=await response.json();
        if(topics.has(result?.id))reply=result;
      }
    } catch {
      if(signal.aborted)throw signal.reason;
    }
  }
  reply ??= localReply(question);
  const replacement: Record<string,string> = { archive:"selected", guide:"how", intro:"hello", signlink:"offline", cascade:"outage" };
  const id=reply?.id ?? knownAnswer(question,true) ?? "unknown";
  return {id:replacement[id] ?? id,text:reply?.text};
}

export function locationFor(id: string) {
  const topic = library.find(item=>item.id===id)?.section;
  const index = projects.findIndex(p => p.voice === id || p.id === topic);
  if (index !== -1) return { index, section:"work" };
  if (id === "selected") return { index:0, section:"work" };
  if (topic === "contact" || id === "goodbye") return { section:"connect" };
  if (topic === "leadership" || id==="community") return { section:"leadership" };
  if (topic === "client") return {section:"client"};
  if (["orbit","hello"].includes(id)) return { section:"intro" };
  if (id === "flowers" || id==="leisure") return { section:"garden" };
  if (topic === "home" || ["how","unknown","mouse","rag","learning"].includes(id)) return;
  return { section:"background" };
}
