import faq from "./faq.json";
import { answers } from "./script.json";

export const library = [
  ...faq.map(({id,section,examples,text}) => ({id,section,examples,line:text})),
  ...answers,
];

function normalize(text:string) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu,"")
    .replace(/\b(ass?is?t[ae]nt|as+ist+a+n+t|assitant|assistnat)\b/g,"assistant")
    .replace(/\b(jai\s*dhe?v+|jai\s*dev)\b/g,"jaidev")
    .replace(/[^a-z0-9+]+/g," ").trim();
}

const examples = new Map([...library].reverse().flatMap(({id,examples}) =>
  examples.map(text => [normalize(text),id] as const)));

const conversation: [RegExp,string][] = [
  [/^(hi|hey|hello|hello there|hey there|good (morning|evening|afternoon)|how are you( doing)?|what s up)( sha)?$/,"greeting"],
  [/^(who (made|designed|built|created|coded|developed) (you|sha|this assistant)|who is your (creator|maker|developer)|what is the name of the person who built you|who are you|introduce yourself|tell me about yourself)$/,"sha"],
  [/^(who is (he|jaidev|your creator)|tell me about (him|jaidev|your creator)|what does (he|jaidev) do|what s (his|jaidev s) job)$/,"intro"],
  [/^(what can you (do|help( me)? with)|why are you here|what is (this|your purpose)|help)$/,"purpose"],
  [/^(what (did|has) (he|jaidev) (build|built|make|made)|show me (his )?(work|projects)|projects|his projects|what are (his|jaidev s) projects)$/,"archive"],
  [/\b(free time|hobbies|hobby|outside (of )?work|for fun|creative coding)\b/,"leisure"],
  [/\b(current job|working (on )?(right )?now|doing now|currently (work|working)|work these days|current role)\b/,"now"],
  [/\b(pin ?head|data storytelling|data analysis projects|storytelling|learn(ed)? (the fundamentals of |about )?ai agents|started with (ai )?agents)\b/,"pinhead"],
  [/\b(retr(y|ies|ied))\b.*\brequest\b|\brequest\b.*\bretr(y|ies|ied)\b/,"retries"],
  [/\b(educated|education|alma mater|university)\b/,"study"],
  [/\b(what|which) (is |are )?(his|jaidev s) (favourite|favorite|best) project\b/,"ceramics"],
  [/^(what|where|who|how|when|why) (is|are|does|do|did|can|was|were) (the )?(amazon|aws|google|microsoft|hcltech|java|python|typescript|ai|software|cloud computing|machine learning|artificial intelligence|rag|an? (llm|ai agent)|chatgpt|github|react|an? api)\b(?!.*\b(jaidev|his|he|portfolio|internship|project|campus|ambassador|role|leader)\b)/,"unknown"],
  [/\b(ceo|stock price|capital of|prime minister|how old|birthday|age|salary|weather|joke|football|politics|girlfriend|boyfriend|his favourite|his favorite)\b/,"unknown"],
];

// Resolve overlapping subjects before semantic search, especially tool vs. guide.
const rules: [RegExp,string][] = [
  [/\bwhat (kind|type) of engineer\b|\bis (he|jaidev) an? (ai|software|electrical|electronics|ai and software) engineer\b|^what does (jaidev|he) do$/,"intro"],
  [/\b(s ?j ?c|student journalist council|website handler)\b/,"sjc"],
  [/\b(salary|girlfriend|boyfriend|parents|age|birthday|phone number|address at home|religion|politics|weather)\b/,"unknown"],
  [/\b(sign ?link(ai)?|sign language)\b.*\b(model|ai|network)\b|\b(model|ai|network)\b.*\b(sign ?link(ai)?|sign language)\b/,"signlink"],
  [/\b(ai projects|selected work)\b/,"archive"],
  [/\b(ai tools|technologies|frameworks)\b.*\b(know|skills|familiar)\b/,"stack"],
  [/\b(copilot|cursor ai|coding assistant|code assistant)\b|who helped.*\b(website|portfolio|site)\b/,"copilot"],
  [/\b(ai assistant|ai tool|assistant)\b.*\b(use[sd]?|using|helped|built this|coded this)\b|\b(use[sd]?|using)\b.*\b(ai assistant|ai tool|coding tool|assistant)\b|\bai\b.*\b(helped|used|built)\b.*\b(portfolio|website|site)\b/,"copilot"],
  [/\b(what|which) ai (did|does) (he|jaidev) use$/,"copilot"],
  [/\b(what|which) (ai|model)\b.*\b(reclaim|recovery agent)\b/,"clarify"],
  [/\bwho (created|made|built|developed) (this|the) (website|portfolio|site)\b/,"copilot"],
  [/\b(power[s]?|powered|model|work|made|voice|llm|trained|built)\b.*\b(sha|chatbot|assistant|guide)\b|\b(sha|assistant|chatbot|guide)\b.*\b(powered|model|work|made|voice|trained|built)\b/,"model"],
  [/\b(sha|portfolio assistant|ai assistant|your name|who are you|introduce yourself)\b/,"sha"],
  [/\b(website|portfolio|site)\b.*\b(made|framework|tech|stack|built|developed)\b|\b(build|built|stack|technology|tech|framework)\b.*\b(site|website|portfolio)\b/,"site"],
  [/\b(available|availability|join|relocation|open to|freelance|hire)\b/,"availability"],
  [/\b(h ?j|ceramics?|pottery|storefront|vessels?|client s college project)\b/,"ceramics"],
  [/\b(github|source code|repositories)\b/,"github"],
  [/\b(student builder|aws|amazon)\b.*\b(leader|ambassador|role|employee|campus|community)\b|\b(he|jaidev|work|role)\b.*\b(aws|amazon)\b|^aws$/,"aws"],
  [/\b(google|gemini)\b.*\b(ambassador|campus|role|program)\b|\b(he|jaidev|work|role)\b.*\bgoogle\b|^google$/,"google"],
  [/\bhcl( ?tech)?\b.*\b(role|ambassador|cohort)\b|\b(he|jaidev|role)\b.*\bhcl( ?tech)?\b|^hcltech$/,"hcl"],
  [/\b(gsarc|placement|coding club)\b/,"campus"],
  [/\b(leadership|ambassadors?|campus roles)\b/,"community"],
  [/\b(rag|retrieval augmented|pdfs?|quarterly results)\b/,"rag"],
  [/\b(double charg\w*|duplicate request\w*|idempoten\w*)\b/,"retries"],
  [/\b(quotas?|stripe|webhooks?)\b/,"quota"],
  [/\b(benchmark|baseline|recover(y|ed)? amount|how much)\b.*\b(reclaim|recover\w*)\b|\breclaim\b.*\b(result\w*|benchmark|baseline|percent\w*)\b/,"benchmark"],
  [/\b(retr(y|ies)|expired card|refusal)\b/,"recovery"],
  [/\b(continuous|sentences|limitations)\b.*\b(sign\w*|gesture\w*)\b|\bsign\w*\b.*\b(continuous|sentences|limitations)\b/,"limitations"],
  [/\b(false alarms?|root cause|decoy)\b/,"trace"],
  [/\b(awards?|prizes?|won)\b/,"awards"],
  [/\b(agentry|covenantcode)\b.*\b(billing|payouts?|payments?|credits?)\b/,"billing"],
  [/\b(what broke|air mouse|solder\w*)\b/,"mouse"],
  [/\b(threads|dspy|agno|n8n)\b/,"pinhead"],
  [/\b(german client|stealth startup|movie trailers?|video generation)\b/,"media"],
  [/\b(publisher payouts?|credit wallet|usage billing)\b/,"billing"],
  [/\b(where is he from|where does he live|where is he based|where is jaidev from)\b/,"contact"],
  [/\b(fly ?rank)\b/,"flyrank"],
  [/\b(what did he ship|what does he work on)\b/,"agentry"],
  [/\b(what about that|what do you mean|which one|tell me more|why|how so)\b$/,"clarify"],
  [/\b(internships|career|work history)\b/,"career"],
  [/\b(resume|cv|curriculum vitae)\b/,"resume"],
  [/\b(contact|reach him|linkedin|book a call|schedule a (call|meeting))\b/,"contact"],
  [/\b(tech stack|technical skills|programming languages|his skills)\b/,"stack"],
  [/\b(where (did|does) (he|jaidev) study|what (is|was) his degree|graduation|cgpa|college|gct eee)\b/,"study"],
  [/\b(covenantcode|covenant code|agentry|agent marketplace|shipped|in production)\b/,"agentry"],
  [/\b(infosys springboard|traffic project|anpr|atcc)\b/,"traffic"],
  [/\b(sign ?link(ai)?|indian sign language)\b/,"signlink"],
  [/\b(cascade sentinel|hackonex)\b/,"cascade"],
  [/\b(step ?up|learning platform)\b/,"stepup"],
];

const editionTopics:[RegExp,string][]=[
  [/\b(reclaim|revenue recovery|razorpay buildathon|failed payments?)\b/,"reclaim"],
  [/\b(antarctica|antarctic|bharati|him ?shakti|station simulator|sih)\b/,"station"],
  [/\b(digital flowers|flower art|lilies|lotus|tulips)\b/,"flowers"],
  [/\b(fly ?rank capstone|metering engine)\b/,"meter"],
];

export function exactAnswer(question:string) {
  return examples.get(normalize(question));
}

export function knownAnswer(question:string,edition=false) {
  const q=normalize(question);
  return examples.get(q) ?? conversation.find(([pattern])=>pattern.test(q))?.[1] ??
    rules.find(([pattern])=>pattern.test(q))?.[1] ??
    (edition ? editionTopics.find(([pattern])=>pattern.test(q))?.[1] : undefined);
}
