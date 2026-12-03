import { GoogleGenAI } from "@google/genai";

// Server-side proxy for Gemini. The API key lives only in Vercel's
// environment variables and is never sent to the browser.
const ALLOWED_MODELS = new Set(["gemini-2.5-flash"]);

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not set on the server." });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  const { model, contents, config } = body || {};
  if (!ALLOWED_MODELS.has(model) || !contents) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({ model, contents, config });
    return res.status(200).json({
      text: response.text ?? "",
      functionCalls: response.functionCalls ?? null,
      groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? null,
    });
  } catch (err: any) {
    return res.status(502).json({ error: err?.message || "Gemini request failed." });
  }
}
