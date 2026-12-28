export const heading = "AI & Software Engineer";
export const contacts = [
  ["jaidevcoder@gmail.com", "mailto:jaidevcoder@gmail.com"],
  ["github.com/jaidevxb", "https://github.com/jaidevxb"],
  ["linkedin.com/in/jaidevb", "https://www.linkedin.com/in/jaidevb/"],
];

export const contributions: Record<string,string[]> = {
  covenant: [
    "Shipped 50+ features for Agentry, an AI agent marketplace, across the Flutter app, React publisher console and Node.js/PostgreSQL backend.",
    "Built usage metering, credit wallets, Razorpay subscriptions, GST invoicing, refunds and publisher payouts.",
    "Designed the agent review workflow and built multi-device WebSocket chat with push notifications.",
    "Built a web platform and generative video, image and audio pipelines for a German client’s ads and film trailers.",
  ],
  flyrank: [
    "Built a multi-tenant LLM billing engine with idempotent metering, quota enforcement and Stripe test subscriptions. Documented 84 tests covering the capstone.",
  ],
  pinhead: [
    "Built a foundation in AI agents by developing a ten-agent DSPy and Agno pipeline to draft, edit and evaluate X threads.",
    "Automated data collection and labeling with n8n and Supabase. Used data storytelling to explain findings across several analysis projects.",
  ],
  traffic: [
    "Combined YOLO and OpenCV to detect, track and classify vehicles, count traffic and recognize license plates.",
  ],
};

export const highlights = [
  {
    name:"Reclaim", note:"Razorpay Buildathon · 2026", url:"https://github.com/jaidevxb/razorpay-buildathon",
    text:"Built an agent that diagnoses failed payments before choosing a recovery action. Recovered 85% of at-risk value in a 100-payment test batch, compared with 45% for blind retries.",
  },
  {
    name:"Cascade Sentinel", note:"2nd place · Hackonex 2026", url:"https://hackonex-team6.vercel.app/",
    text:"Traced a simulated network outage to one configuration change and flagged it 105 minutes before collapse. Validated the detector against over 200 randomized incidents.",
  },
  {
    name:"SignlinkAI", note:"1st prize · Hackovate 2025", url:"",
    text:"Trained a custom CNN to recognize 150+ Indian Sign Language gestures with under 100 ms inference. Captured gestures with OpenCV and converted predictions to speech offline.",
  },
  {
    name:"StepUp", note:"Learning platform · 2026", url:"https://stepup.pages.dev/",
    text:"Built structured tracks, project logs and a public gallery for 40+ learners using Next.js and Supabase.",
  },
];
