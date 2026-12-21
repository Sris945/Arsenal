// The model call for the advisory reviewer: Google's Gemini API over plain HTTPS, so the reviewer has no dependencies.
// Returns { stop_reason, text } where stop_reason is 'end_turn', 'max_tokens' or 'refusal' (what core.mjs checks).
// Docs: https://ai.google.dev/gemini-api/docs/structured-output (responseJsonSchema) and /text-generation (systemInstruction).
export const DEFAULT_MODEL = 'gemini-3.8-flash'; // override with the ARSENAL_REVIEW_MODEL repo variable (e.g. if this model has no free tier on your key)
const BLOCKED = new Set(['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII', 'RECITATION', 'IMAGE_SAFETY']);

export function makeGeminiCall({ key, model = DEFAULT_MODEL, fetchImpl = fetch, maxOutputTokens = 8000, timeoutMs = 60_000 }) {
  return async (system, user, schema) => {
    const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, // header, never the URL, so the key cannot end up in a log line
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { maxOutputTokens, responseMimeType: 'application/json', responseJsonSchema: schema },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) throw new Error(`Gemini API returned HTTP ${res.status}`); // status only: the body could echo the prompt
    const j = await res.json();
    const cand = j.candidates?.[0];
    if (j.promptFeedback?.blockReason || BLOCKED.has(cand?.finishReason)) return { stop_reason: 'refusal', text: '' };
    const text = (cand?.content?.parts ?? []).filter((p) => !p.thought && typeof p.text === 'string').map((p) => p.text).join('');
    return { stop_reason: cand?.finishReason === 'MAX_TOKENS' ? 'max_tokens' : 'end_turn', text };
  };
}
