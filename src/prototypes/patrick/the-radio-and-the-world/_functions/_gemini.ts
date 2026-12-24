// Google's image model, called with the GEMINI_API_KEY secret. Server only.
import { FunctionError } from '@module/functions';

const IMAGE_MODEL = 'gemini-nano-banana-3';

type InlineData = { mimeType: string; data: string };
export type Part = { text: string } | { inlineData: InlineData };
type Answer = {
  error?: { message?: string };
  candidates?: { content?: { parts?: { text?: string; inlineData?: InlineData }[] } }[];
};

/** An image sent with a request, from a data URL, or null when it isn't one. */
export function imagePart(dataUrl: unknown): Part | null {
  const match = typeof dataUrl === 'string' ? /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/s.exec(dataUrl) : null;
  return match ? { inlineData: { mimeType: match[1]!, data: match[2]! } } : null;
}

/** What an image costs at Google's published prices, rounded up. */
export const CENTS_AN_IMAGE = 5;

/** Paints one image and returns it as it came: its type and its bytes in base64. */
export async function paint(apiKey: string, parts: Part[], aspectRatio: '16:9' | '3:2' | '1:1'): Promise<InlineData> {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${IMAGE_MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio } } }),
  });
  const answer = (await response.json().catch(() => ({}))) as Answer;
  if (!response.ok) throw new FunctionError(answer.error?.message ?? `${IMAGE_MODEL} failed (${response.status}).`, 502);
  for (const candidate of answer.candidates ?? [])
    for (const { inlineData } of candidate.content?.parts ?? []) if (inlineData?.data) return inlineData;
  throw new FunctionError('The model returned no image. Try again.', 502);
}
