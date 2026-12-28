export const projects = [
  {
    id: "reclaim", title: "Reclaim", kind: "AI agent", metric: "85% recovered", year: "2026",
    intro: "A payment failed. Should you really try again?",
    detail: "An expired card needs a new payment method. A timeout might just need time. I built an agent that diagnoses the failure, chooses a permitted next step and logs the decision.",
    result: "In a 100-payment test batch, Reclaim recovered ₹96,433 of ₹112,865 at risk. Blind retries recovered ₹50,601 on the same batch. The agent also respected a customer's refusal.",
    tech: "Python, Razorpay, Gemini", image: "/reclaim.webp", alt: "Reclaim's read-only payment recovery dashboard",
    demo: "https://razorpay-buildathon-dlho.onrender.com", source: "razorpay-buildathon", voice: "reclaim",
  },
  {
    id: "signlink", title: "SignlinkAI", kind: "Computer vision", metric: "Under 100 ms", year: "2025",
    intro: "Giving hand gestures a voice, without Wi-Fi.",
    detail: "We built an offline recognizer for over 150 Indian Sign Language gestures. OpenCV captures a gesture, a custom CNN predicts its label, and an on-device speech engine reads it aloud.",
    result: "Inference takes less than a tenth of a second. The model recognizes individual signs rather than continuous sentences. First prize at Hackovate 2025.",
    tech: "Python, PyTorch, OpenCV, pyttsx3", image: "/signlink.webp", alt: "Hackovate 2025 award announcement for the SignlinkAI team",
    demo: "", source: "", voice: "offline",
  },
  {
    id: "cascade", title: "Cascade Sentinel", kind: "Reliability", metric: "105 min of warning", year: "2026",
    intro: "Which small change took down a network?",
    detail: "Our team compared each service with its own load-adjusted baseline, then traced sustained slowdowns back through the dependency graph. Eight evidence checks helped distinguish the real change from a decoy.",
    result: "In the Hackonex simulation we traced the outage to a gateway configuration change and flagged the need to intervene 105 minutes before collapse. Second place at Hackonex 2026.",
    tech: "TypeScript, dependency graphs, time series", image: "/cascade.webp", alt: "Cascade Sentinel dependency map highlighting the failing gateway",
    demo: "https://hackonex-team6.vercel.app/?t=83", source: "", voice: "outage",
  },
  {
    id: "station", title: "HIMSHAKTI", kind: "Energy simulation", metric: "365 days simulated", year: "2026",
    intro: "How long can an Antarctic station run before the next ship arrives?",
    detail: "At Bharati, diesel generators also heat buildings and melt snow for water. Turning one off can mean burning more fuel in a boiler. Our SIH prototype accounts for both loads together.",
    result: "An hourly simulation runs a full year in the browser. Change the wind, temperature or crew size to see what happens to the station’s remaining days of fuel. This is a model, not live station data.",
    tech: "TypeScript, React, Recharts", image: "/station.webp", alt: "Bharati energy simulation with adjustable weather and fuel projections",
    demo: "", source: "sih26", voice: "station",
  },
  {
    id: "stepup", title: "StepUp", kind: "Web platform", metric: "40+ learners", year: "2026",
    intro: "What did you build after the tutorial?",
    detail: "We rebuilt a learning platform around finishing projects. Learners choose a structured track, log what changed each week and publish the finished work to a public gallery.",
    result: "More than 40 learners have used the platform across multiple tracks. The project log gives each of them a record of decisions, not just a streak counter.",
    tech: "Next.js, TypeScript, Supabase", image: "/step.webp", alt: "StepUp learning platform and track selection",
    demo: "https://stepup.pages.dev/", source: "", voice: "stepup",
  },
] as const;

export type Project = typeof projects[number];
