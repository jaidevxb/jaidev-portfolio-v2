import { knownAnswer, library } from "../../relay/questions";
import { prompts } from "../../editions/notes";
import { lastTopic, localReply, quickAnswer, readTurns, subject, topics } from "../../relay/conversation";
import { generate } from "./openrouter";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const runtime = "nodejs";

async function loadIndex() {
  const { pipeline, env } = await import("@huggingface/transformers");
  env.cacheDir = process.env.VERCEL ? join(tmpdir(), "sha-models") : ".cache/models";
  const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });
  const encode = async (text: string[]) => {
    const output = await model(text, { pooling: "mean", normalize: true });
    return output.tolist() as number[][];
  };
  const examples = library.flatMap(answer => answer.examples.map(text => ({ text, id: answer.id })));
  const originalCount = examples.length;
  for (const [id, phrases] of Object.entries(prompts)) {
    examples.push(...phrases.map(text => ({text, id})));
  }
  const vectors:number[][] = [];
  for (let i=0;i<examples.length;i+=32) {
    vectors.push(...await encode(examples.slice(i,i+32).map(example=>example.text)));
  }
  return async (question: string, edition: boolean) => {
    const [query] = await encode([question]);
    const scores = new Map<string,number>();
    vectors.forEach((v, i) => {
      if (!edition && i >= originalCount) return;
      const score = v.reduce((sum, x, j) => sum + x * query[j], 0);
      const id=examples[i].id;
      scores.set(id, Math.max(scores.get(id) ?? -1,score));
    });
    const [[id,best],[,runnerUp]]=[...scores].sort((a,b)=>b[1]-a[1]);
    if(best < .64)return "unknown";
    return best < .76 || best-runnerUp < .065 ? "clarify" : id;
  };
}

let index: ReturnType<typeof loadIndex> | undefined;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.question !== "string" || !body.question.trim() || body.question.length > 300) {
    return Response.json({ error: "Enter a question up to 300 characters." }, { status: 400 });
  }
  const question=body.question.trim();
  const history=readTurns(body.history);
  const topic=topics.has(body.topic) ? subject(body.topic) : lastTopic(history);
  const quick=quickAnswer(question,topic);
  if(quick)return Response.json(quick);
  const reply=await generate(question,history,topic,request.signal);
  if(reply)return Response.json(reply);
  const local=localReply(question);
  if(local)return Response.json(local);
  const known = knownAnswer(question,body.edition === true);
  if (known) return Response.json({id:known});
  if(request.signal.aborted)return new Response(null,{status:499});
  try {
    index ??= loadIndex();
    const search = await index;
    return Response.json({ id: await search(question, body.edition === true) });
  } catch {
    index = undefined;
    return Response.json({ id:"unknown" });
  }
}
