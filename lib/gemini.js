// Server-only helper that talks to the Gemini REST API.
// The API key is read from process.env and never reaches the browser.

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export class AIError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = "AIError";
    this.status = status;
  }
}

function parseJSON(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AIError("The AI returned an unexpected response. Please try again.", 502);
  }
}

// Sends a prompt and returns the parsed JSON object produced by the model.
export async function generateJSON({ system, prompt, temperature = 0.4 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AIError("AI is not configured yet. Add GEMINI_API_KEY to your environment variables.", 500);
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature },
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch (err) {
    if (err?.name === "TimeoutError") throw new AIError("The AI took too long to respond. Please try again.", 504);
    throw new AIError("Could not reach the AI service. Check your connection and try again.", 502);
  }

  if (!res.ok) {
    // Logs Google's real reason in the terminal (never includes your key).
    console.error("Gemini error:", res.status, await res.clone().text());
    if (res.status === 429) throw new AIError("AI rate limit reached. Wait a minute and try again.", 429);
    if (res.status === 400 || res.status === 403) {
      throw new AIError("The AI request was rejected. Check that GEMINI_API_KEY and GEMINI_MODEL are valid.", 502);
    }
    if (res.status === 404) {
      throw new AIError(`Model "${model}" was not found. Set GEMINI_MODEL to a current model ID.`, 502);
    }
    throw new AIError(`AI service error (${res.status}).`, 502);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) {
    throw new AIError("The AI did not return any content (it may have been blocked). Try different text.", 502);
  }
  return parseJSON(text);
}