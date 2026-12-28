import { projects } from "../editions/work";
import { experience } from "../bio";
import { exactAnswer, knownAnswer, library } from "./questions";

export type Reply = {id:string; text?:string};
export type Turn = {question:string; id:string; answer:string};
export const historyLimit = 6;
export const maxAnswer = 600;
export const topics = new Set([
  ...library.map(item=>item.id), ...projects.map(p=>p.voice), "unknown","selected","flowers","meter","how","hello",
]);

export function readTurns(input:unknown):Turn[] {
  if (!Array.isArray(input)) return [];
  return input.slice(-historyLimit).flatMap(item=>{
    if(!item || !topics.has(item.id) || typeof item.question!=="string" || typeof item.answer!=="string")return [];
    return [{id:item.id,question:item.question.slice(0,300),answer:item.answer.slice(0,maxAnswer)}];
  });
}

export function subject(id:string) {
  const section=library.find(entry=>entry.id===id)?.section;
  const project=projects.find(p=>p.voice===id || p.id===id || p.id===section);
  if(project)return project.voice;
  if(["now","teams","billing","chat","media","review"].includes(id))return "agentry";
  if(["quota","testing","retries","meter"].includes(id))return "flyrank";
  return id;
}

export function lastTopic(turns:Turn[]) {
  const turn=turns.findLast(t=>!["unknown","clarify","greeting","purpose"].includes(t.id));
  return turn && subject(turn.id);
}

const details:Record<string,string>={
  agentry:"teams",flyrank:"retries",station:"fuel",reclaim:"benchmark",offline:"limitations",
  outage:"trace",career:"now",community:"campus",sha:"model",intro:"career",hello:"career",
};

// The same contextual answers work in the browser and when the provider is unavailable.
export function followUp(question:string,topic?:string):Reply|undefined {
  const q=question.toLowerCase().replace(/[?.!]+$/,"").trim();
  const project=projects.find(p=>p.voice===topic);
  const job=experience.find(job=>job.id===(topic==="agentry"?"covenant":topic));
  const related=/\b(it|that|this|there|they|its|those|he use|he used|the (results?|outcome|impact|tech stack))\b/.test(q) ||
    /^(and |what about |how about |(?:can you )?tell me more|go on|more|why$|how so|tech stack|results|which tools|what tech)/.test(q);
  if(!related || !topic || /\b(jaidev|his (skills|tech stack|career|degree|experience)|sha|copilot|assistant|portfolio|website)\b/.test(q))return;
  const explicit=knownAnswer(q,true);
  if(explicit && subject(explicit)!==topic && !["clarify","stack","awards","testing","recovery"].includes(explicit))return;
  if(job && /\b(before that|previous (role|job|internship))\b/.test(q)){
    const previous=experience[experience.indexOf(job)+1];
    return previous ? {id:previous.id,text:`Another role on his résumé: ${previous.role} at ${previous.company} (${previous.dates}).`} : {id:"career"};
  }
  if(job && /\b(when|how long|dates)\b/.test(q))
    return {id:topic,text:`${job.company} · ${job.role} · ${job.dates}.`};
  if(job && /\b(what did he do there|what did he build there|tell me more|what else|his role)\b/.test(q))
    return {id:topic,text:`${job.company} — ${job.role}. ${job.text.replace("I built","he built")}`};
  if(project) {
    if(/\b(stack|technolog\w*|tech|tools|framework\w*|built with|made with|did he use)\b/.test(q))
      return {id:project.voice,text:`${project.title} uses ${project.tech}.`};
    if(/\b(result\w*|impact|how much|how many|award\w*|win|won|outcome|how fast|metrics?|how did it do|how did it perform)\b/.test(q))
      return {id:project.voice,text:project.result};
    if(/\b(how (did|does) (it|that|this)|explain|tell me more|how it works|more detail\w*)\b|^why$/.test(q))
      return {id:project.voice,text:project.detail.replace(/\bI /g,"Jaidev ").replace(/^We /,"The team ").replace(/^Our team /,"The team ")};
  }
  if(topic==="agentry"){
    if(/\b(billing|payments?|payouts?|wallet)\b/.test(q))return {id:"billing"};
    if(/\b(tech|stack|tools|backend|he use)\b/.test(q))return {id:"agentry"};
    if(/\b(chat|notifications?)\b/.test(q))return {id:"chat"};
  }
  if(topic==="flyrank" && /\b(retr\w*|duplicate\w*|double)\b/.test(q))return {id:"retries"};
  if(/^(tell me more|what else|go on|more|and then|what did he do there|how so)$/.test(q))
    return {id:details[topic] ?? "clarify"};
}

export function localReply(question:string):Reply|undefined {
  const q=question.toLowerCase();
  if (/\b(why (should|would) (we|i) hire|what (makes|sets) (him|jaidev) (different|stand out|apart)|good fit for)\b/.test(q))
    return {id:"agentry",text:"He can take a model all the way to a working product. SignlinkAI runs offline in under 100 ms per inference, and at CovenantCode he shipped 50+ features across a mobile app, publisher console and backend."};
  if (/\b(backend|back[- ]end|server[- ]side)\b/.test(q) && !/\b(flyrank|reclaim|pinhead|what is a)\b/.test(q))
    return {id:"billing",text:"He built billing, wallets and publisher payouts for Agentry on Node.js and PostgreSQL. At FlyRank he built a separate metering engine that prevents duplicate charges when requests are retried."};
  if (/\bstartups?\b/.test(q))return {id:"media"};
  if (/\b(ml background|machine learning experience|agent projects|ai experience)\b/.test(q))return {id:"usesai"};
  if (/\b(strongest|top|standout|best|favourite|favorite) projects\b/.test(q))return {id:"selected"};
}

export function quickAnswer(question:string,topic?:string):Reply|undefined {
  if(/\bwhy (should|would) (we|i) hire\b/i.test(question))return;
  const exact=exactAnswer(question);
  const id=knownAnswer(question,true);
  if(id==="model" || id==="guide")
    return {id,text:"I use recorded answers and local MiniLM search. When configured, OpenRouter’s free models handle custom questions using portfolio notes. My tour voice is Kokoro, and your browser can read new answers aloud."};
  if(exact)return {id:exact};
  const follow=followUp(question,topic);
  if(follow)return follow;
  if(id && (["greeting","sha","purpose","unknown","copilot","resume","contact","email","github","availability"].includes(id) ||
    question.trim().split(/\s+/).length<=3))return {id};
}
