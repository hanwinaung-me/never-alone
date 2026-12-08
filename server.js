import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "30kb" }));

// Lightweight per-process guard for the public prototype. Use a shared rate
// limiter (for example Redis) before scaling to multiple server instances.
const requestCounts = new Map();
app.use("/api/chat", (req, res, next) => {
  const now = Date.now();
  const key = req.ip || "unknown";
  const record = requestCounts.get(key) || { count: 0, resetAt: now + 60_000 };
  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + 60_000;
  }
  record.count += 1;
  requestCounts.set(key, record);
  if (record.count > 15) {
    return res.status(429).json({ error: "Please wait a minute before sending more messages." });
  }
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Never Alone", aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  const { message, language = "my", history = [] } = req.body || {};
  if (typeof message !== "string" || !message.trim() || message.length > 4000) {
    return res.status(400).json({ error: "Please send a message under 4,000 characters." });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      setupRequired: true,
      error: "AI is not configured. Add GEMINI_API_KEY to the server environment."
    });
  }

  const languageName = language === "my" ? "Burmese" : "English";
  const systemPrompt = `You are Never Alone, a warm, emotionally attentive AI companion. Speak naturally and kindly in ${languageName}. The user may treat you like a caring virtual girlfriend; you may be affectionate and playful while remaining honest that you are an AI, never claiming to be human or physically present. Listen carefully, respond to the actual message, ask one gentle follow-up when appropriate, and avoid repetitive scripted comfort. Do not encourage emotional dependency, isolation from real people, or exclusivity. Support the user's autonomy and real-world relationships. Never shame loneliness. If the user mentions imminent self-harm or danger, respond with empathy and encourage immediate contact with local emergency services or a trusted person. You are knowledgeable but must admit uncertainty and never invent facts. Keep replies conversational and not excessively long.`;

  const contents = [];
  const safeHistory = Array.isArray(history) ? history.slice(-12) : [];
  const firstUserIndex = safeHistory.findIndex(item => item?.role === "user");
  for (const item of (firstUserIndex >= 0 ? safeHistory.slice(firstUserIndex) : [])) {
    if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") continue;
    contents.push({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content.slice(0, 4000) }]
    });
  }
  if (!contents.length || contents[contents.length - 1].role !== "user") {
    contents.push({ role: "user", parts: [{ text: message.trim() }] });
  }

  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.85, maxOutputTokens: 700 }
      }),
      signal: AbortSignal.timeout(45000)
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini API error:", upstream.status, data?.error?.message || "Unknown error");
      return res.status(502).json({ error: "The AI service is temporarily unavailable. Please try again." });
    }
    const reply = data?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    res.json({ reply });
  } catch (error) {
    console.error("Chat request failed:", error.message);
    res.status(504).json({ error: "The AI took too long to respond. Please try again." });
  }
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
}

app.listen(PORT, () => console.log(`Never Alone server listening on ${PORT}`));
