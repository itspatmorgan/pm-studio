// Google's models, called with the GEMINI_API_KEY secret. Server only.
import { FunctionError } from '@module/functions';

const IMAGE_MODEL = 'gemini-nano-banana-3';
const TEXT_MODEL = 'gemini-3.8-flash';

type InlineData = { mimeType: string; data: string };
export type Part = { text: string } | { inlineData: InlineData };
type Answer = {
  error?: { message?: string };
  candidates?: { content?: { parts?: { text?: string; inlineData?: InlineData }[] } }[];
};

async function generate(apiKey: string, model: string, parts: Part[], generationConfig: object): Promise<Answer> {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig }),
  });
  const answer = (await response.json().catch(() => ({}))) as Answer;
  if (!response.ok) throw new FunctionError(answer.error?.message ?? `${model} failed (${response.status}).`, 502);
  return answer;
}

/** An image sent with a request, from a data URL, or null when it isn't one. */
export function imagePart(dataUrl: unknown): Part | null {
  const match = typeof dataUrl === 'string' ? /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/s.exec(dataUrl) : null;
  return match ? { inlineData: { mimeType: match[1]!, data: match[2]! } } : null;
}

/** What an image costs at Google's published prices, rounded up, with the little writing that goes with it. */
export const CENTS_AN_IMAGE = 5;

/** Draws one image, as a data URL. Without a shape, it's the shape of the last image sent. */
export async function generateImage(apiKey: string, parts: Part[], aspectRatio?: '9:16' | '3:4' | '1:1'): Promise<string> {
  const answer = await generate(apiKey, IMAGE_MODEL, parts, {
    responseModalities: ['IMAGE'],
    ...(aspectRatio && { imageConfig: { aspectRatio } }),
  });
  for (const candidate of answer.candidates ?? [])
    for (const { inlineData } of candidate.content?.parts ?? [])
      if (inlineData?.data) return `data:${inlineData.mimeType || 'image/png'};base64,${inlineData.data}`;
  throw new FunctionError('The model returned no image. Try again, or change the motif.', 502);
}

/** Writes one JSON value, about any images sent with it. */
export async function generateJson(apiKey: string, prompt: string, images: Part[] = [], temperature = 0.7): Promise<unknown> {
  const answer = await generate(apiKey, TEXT_MODEL, [...images, { text: prompt }], {
    responseMimeType: 'application/json',
    temperature,
  });
  return JSON.parse(answer.candidates?.[0]?.content?.parts?.[0]?.text ?? '');
}
