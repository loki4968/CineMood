const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const GROQ_BASE = 'https://api.groq.com/openai/v1';

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: string;
}

type Contents = Array<{ role: string; parts: Array<{ text: string }> }>;

function parseRetryDelay(errJson: string): number | null {
  try {
    const data = JSON.parse(errJson);
    const details = data?.error?.details;
    if (!Array.isArray(details)) return null;
    const retryInfo = details.find((d: { '@type'?: string }) => d?.['@type']?.includes('RetryInfo'));
    const delay = retryInfo?.retryDelay;
    if (typeof delay !== 'string') return null;
    const match = delay.match(/^(\d+(?:\.\d+)?)s?$/);
    return match ? Math.ceil(parseFloat(match[1]) * 1000) : null;
  } catch {
    return null;
  }
}

function contentsToMessages(contents: Contents): Array<{ role: string; content: string }> {
  return contents.map((c) => ({
    role: c.role === 'model' ? 'assistant' : c.role,
    content: c.parts[0]?.text ?? '',
  }));
}

async function callGroq(contents: Contents): Promise<string> {
  if (!GROQ_API_KEY || GROQ_API_KEY === 'your_groq_api_key') {
    throw new Error('Groq API key not configured. Add VITE_GROQ_API_KEY to .env for fallback.');
  }
  const messages = contentsToMessages(contents);
  const res = await fetch(`${GROQ_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages,
      temperature: 0.7,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API error: ${res.status} ${err}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? '';
}

async function callGemini(contents: Contents): Promise<string> {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key') {
    return 'Gemini API key is not configured. Add VITE_GEMINI_API_KEY to your .env file.';
  }
  const res = await fetch(
    `${GEMINI_BASE}/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents }),
    }
  );
  const errText = await res.text();
  if (!res.ok) {
    if (res.status === 429) {
      const delayMs = parseRetryDelay(errText);
      if (delayMs != null && delayMs > 0 && delayMs <= 120000) {
        await new Promise((r) => setTimeout(r, delayMs));
        const retry = await fetch(
          `${GEMINI_BASE}/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents }),
          }
        );
        if (!retry.ok) {
          if (GROQ_API_KEY && GROQ_API_KEY !== 'your_groq_api_key') {
            return callGroq(contents);
          }
          throw new Error('Gemini quota exceeded. Add VITE_GROQ_API_KEY for fallback, or wait and retry.');
        }
        const retryData = await retry.json();
        return retryData?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      }
      if (GROQ_API_KEY && GROQ_API_KEY !== 'your_groq_api_key') {
        return callGroq(contents);
      }
      throw new Error('Gemini API quota exceeded. Add VITE_GROQ_API_KEY for fallback, or wait and retry.');
    }
    throw new Error(`Gemini API error: ${res.status} ${errText}`);
  }
  const data = JSON.parse(errText);
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

async function callAI(contents: Contents): Promise<string> {
  try {
    return await callGemini(contents);
  } catch (e) {
    if (GROQ_API_KEY && GROQ_API_KEY !== 'your_groq_api_key') {
      return callGroq(contents);
    }
    throw e;
  }
}

export async function chatWithGemini(text: string, history: GeminiMessage[]): Promise<string> {
  const contents = [
    ...history.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.parts }],
    })),
    { role: 'user', parts: [{ text }] },
  ];
  return callAI(contents);
}

/** Get 5 movie suggestions from mood text. Returns JSON: { movies: [{ title: string, year?: string, reason: string }] } */
export async function getMoodMovieSuggestions(moodText: string): Promise<{ title: string; year?: string; reason: string }[]> {
  const hasGemini = GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key';
  const hasGroq = GROQ_API_KEY && GROQ_API_KEY !== 'your_groq_api_key';
  if (!hasGemini && !hasGroq) return [];
  const prompt = `Based on this mood/feeling: "${moodText}", suggest exactly 5 movies. Return ONLY a JSON array, no other text. Format:
[{"title":"Movie Title","year":"2020","reason":"Short reason why it fits this mood"}]`;
  try {
    const raw = await callAI([{ role: 'user', parts: [{ text: prompt }] }]);
    const json = raw.replace(/```json?\s*/g, '').replace(/```\s*/g, '').trim();
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export async function analyzeSentiment(
  youtubeTitles: string[],
  newsHeadlines: string[]
): Promise<{ sentiment: string; audienceMood: string; trend: string } | null> {
  const hasGemini = GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key';
  const hasGroq = GROQ_API_KEY && GROQ_API_KEY !== 'your_groq_api_key';
  if (!hasGemini && !hasGroq) return null;
  const prompt = `Based on these YouTube video titles and news headlines about a movie, respond with exactly 3 short phrases in this JSON format (no other text):
{"sentiment":"Positive/Neutral/Negative","audienceMood":"one short phrase","trend":"one short phrase"}

YouTube titles: ${youtubeTitles.slice(0, 5).join('; ') || 'none'}
News headlines: ${newsHeadlines.slice(0, 5).join('; ') || 'none'}`;
  try {
    const raw = await callAI([{ role: 'user', parts: [{ text: prompt }] }]);
    const json = raw.replace(/```json?\s*/g, '').replace(/```\s*/g, '').trim();
    const parsed = JSON.parse(json);
    return {
      sentiment: parsed.sentiment ?? 'Neutral',
      audienceMood: parsed.audienceMood ?? 'Unknown',
      trend: parsed.trend ?? 'Unknown',
    };
  } catch {
    return null;
  }
}
