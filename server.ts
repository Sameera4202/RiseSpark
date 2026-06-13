import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini API client safely
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Robust backup curations if Gemini API fails or is not yet configured
const FALLBACK_QUOTES = [
  { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs", category: "Life" },
  { text: "The sky is not the limit. Your mind is.", author: "Marilyn Monroe", category: "Life" },
  { text: "Consistency beats talent when talent fails to be consistent.", author: "Dwayne Johnson", category: "Fitness" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", category: "Self-Confidence" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar", category: "Study" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt", category: "Success" },
  { text: "The only limit to our realization of tomorrow is our doubts of today.", author: "Franklin D. Roosevelt", category: "Self-Confidence" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela", category: "Study" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin", category: "Success" },
  { text: "The hard days are what make you stronger.", author: "Aly Raisman", category: "Fitness" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso", category: "Success" },
  { text: "Focus entirely on the path ahead, not the distractions beside you.", author: "Uplifting Guide", category: "Self-Confidence" }
];

const FALLBACK_TIPS: Record<string, Array<{ title: string; content: string }>> = {
  Study: [
    { title: "Active Recall", content: "Test yourself on concepts immediately rather than rereading passive text summaries multiple times." },
    { title: "Pomodoro Protocol", content: "Work continuously for 25 minutes, then enjoy a completely offline, refreshing 5-minute break." },
    { title: "Feynman Technique", content: "Explain complex subjects in extremely simple terms to identify gaps in your own understanding." }
  ],
  Work: [
    { title: "Eat the Frog First", content: "Tackle your most intimidating, high-impact assignment first thing in the morning when focus peaks." },
    { title: "Time Blocking", content: "Assign rigid blocks of time to specific tasks to eliminate context switching and maximize output." },
    { title: "Batch Communications", content: "Process emails and chats during 3 designated intervals daily instead of reactive notifications." }
  ],
  Fitness: [
    { title: "Habit Stacking", content: "Anchor workouts to an existing routine, like exercising immediately after your morning coffee." },
    { title: "Micro-movements", content: "If pressed for time, a brief 10-minute dynamic stretching routine keeps your motor tracks alive." },
    { title: "Progressive Refinement", content: "Log your workouts strictly and aim to lift slightly heavier or run 1% further each week." }
  ],
  "Personal Growth": [
    { title: "Five-Minute Journaling", content: "Document today's primary win, secondary opportunity, and tertiary learning lesson in writing." },
    { title: "Digital Distancing", content: "Turn off all irrelevant phone alerts and configure grayscale screens to diminish dopamine traps." },
    { title: "Gratitude Reflection", content: "List 3 specific things you are grateful for each evening to build resilience and happiness." }
  ]
};

const FALLBACK_AFFIRMATIONS = [
  "I am fully equipped to handle obstacles that surface today.",
  "I choose progress over perfection and embrace continuous learning.",
  "Every single action I execute brings me closer to my vision.",
  "I hold the key to my own confidence, motivation, and positive energy.",
  "I am trusting the journey, proud of my growth, and excited for tomorrow.",
  "My capacity to conquer complex objectives is getting stronger hourly.",
  "I allow myself to breathe deeply, think clearly, and act purposefully."
];

// Helper to check API Key availability
const hasValidApiKey = (): boolean => {
  return typeof process.env.GEMINI_API_KEY === "string" && 
         process.env.GEMINI_API_KEY.trim() !== "" && 
         process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
};

// --- API Endpoints ---

// 1. Generate Quote
app.get("/api/quote", async (req, res) => {
  const category = (req.query.category as string) || "General";
  
  if (!hasValidApiKey()) {
    // Graceful fallback helper
    const filtered = FALLBACK_QUOTES.filter(
      q => category === "General" || q.category.toLowerCase() === category.toLowerCase()
    );
    const pool = filtered.length > 0 ? filtered : FALLBACK_QUOTES;
    const item = pool[Math.floor(Math.random() * pool.length)];
    return res.json({ ...item, isAi: false });
  }

  try {
    const prompt = category === "General" 
      ? "Generate a deeply inspirational and beautiful motivational quote. The quote can cover general subjects like determination, focus, passion, life, or perseverance. Return the author and category (using one of Success, Study, Life, Fitness, Self-Confidence)."
      : `Generate a deeply inspirational, fresh, and powerful motivational quote specifically within the "${category}" category. Create dynamic quotes not commonly found online. Include a matching author and verify the category matches "${category}".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an elite inspirational author and life coach. You produce impactful, eloquent quotes that inspire action, warmth, and resilience. Never generic slop.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "The beautiful motivational quote." },
            author: { type: Type.STRING, description: "The author's name (could be famous or anonymous)." },
            category: { type: Type.STRING, description: "One of: Success, Study, Life, Fitness, Self-Confidence" }
          },
          required: ["text", "author", "category"]
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json({ ...parsed, isAi: true });
  } catch (err: any) {
    console.error("Gemini api/quote error:", err);
    const filtered = FALLBACK_QUOTES.filter(
      q => category === "General" || q.category.toLowerCase() === category.toLowerCase()
    );
    const pool = filtered.length > 0 ? filtered : FALLBACK_QUOTES;
    const item = pool[Math.floor(Math.random() * pool.length)];
    return res.json({ ...item, isAi: false, fallbackReason: "Api failure" });
  }
});

// 2. Productivity Tips Category
app.get("/api/tips", async (req, res) => {
  const category = (req.query.category as string) || "Study";

  if (!hasValidApiKey()) {
    const list = FALLBACK_TIPS[category] || FALLBACK_TIPS["Study"];
    return res.json(list.map(t => ({ ...t, isAi: false })));
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Design 3 cutting-edge, actionable productivity tips specifically configured for the "${category}" domain. Ensure titles are descriptive and contents provide practical implementation instructions under 25 words.`,
      config: {
        systemInstruction: "You are a master productivity consultant. Provide tactical, specific guidance and avoid generic, high-level platitudes.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Quick punchy method/strategy label" },
              content: { type: Type.STRING, description: "Actionable 1-2 sentence advice under 25 words" }
            },
            required: ["title", "content"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "[]");
    return res.json(parsed.map((item: any) => ({ ...item, isAi: true })));
  } catch (err) {
    console.error("Gemini api/tips error:", err);
    const list = FALLBACK_TIPS[category] || FALLBACK_TIPS["Study"];
    return res.json(list.map(t => ({ ...t, isAi: false })));
  }
});

// 3. Positive Affirmations
app.get("/api/affirmation", async (req, res) => {
  if (!hasValidApiKey()) {
    const shuffled = [...FALLBACK_AFFIRMATIONS].sort(() => 0.5 - Math.random());
    return res.json(shuffled.slice(0, 5).map(val => ({ text: val, isAi: false })));
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Formulate 5 elegant, empowering positive affirmations. They must be spoken in the first person (I am, I choose), sounding deeply sincere, bold, and soothing. Ensure each affirmation is one sentence long.",
      config: {
        systemInstruction: "You are an expert mindful psychologist. Write positive, strong affirmations focused on personal agency, peace, and resilience.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The single-sentence positive affirmation" }
            },
            required: ["text"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "[]");
    return res.json(parsed.map((item: any) => ({ ...item, isAi: true })));
  } catch (err) {
    console.error("Gemini api/affirmation error:", err);
    const shuffled = [...FALLBACK_AFFIRMATIONS].sort(() => 0.5 - Math.random());
    return res.json(shuffled.slice(0, 5).map(val => ({ text: val, isAi: false })));
  }
});

// 4. API Status / Keys Confirmed (Helpful for diagnostic state)
app.get("/api/status", (req, res) => {
  res.json({
    appName: "Daily Motivation",
    hasApiKey: hasValidApiKey(),
    timestamp: new Date().toISOString()
  });
});

// --- Server & Vite Mounting ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Daily Motivation] Server running on http://localhost:${PORT}`);
  });
}

startServer();
