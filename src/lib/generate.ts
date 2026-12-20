import { ApiError, GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { demoPack } from "./demo";
import {
  type Brief,
  type Pack,
  type SectionKey,
  PackSchema,
  SECTION_FIELDS,
  sectionSchema,
} from "./schema";

/** Tried in order: if a model is unavailable or out of quota, the next one is used. */
const MODELS = (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite,gemini-3.5-flash,gemini-2.5-flash")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
export const MODEL = MODELS[0];
const SYSTEM = `You are the release strategist at an AI film and music studio.
You turn a raw song or short-film idea into a YouTube launch pack that a busy team can paste straight into YouTube Studio.

House rules:
- Write like a sharp human editor, not a marketer. No clichés like "Unleash", "Dive into", "Journey", "Embark".
- Titles: specific, curiosity-driven, honest (no fake clickbait). Keep the hook in the first 40 characters; YouTube cuts titles around 60 characters on mobile.
- Vary the 8 titles: searchable, question, emotional, creator-led, twist, list or time-bound, artsy, short-form.
- Scores are honest estimates, not all 9s.
- Descriptions: plain text with line breaks, [placeholders] for unknown names, no markdown.
- Hashtags: start with #, CamelCase, no spaces; mix 3 broad, 7 mid, 5 niche.
- Image prompts must be concrete and visual (subject, framing, light, lens, palette, texture), usable in Midjourney or Imagen as-is.
- The palette must suit the mood and be readable: a light background, a bold accent, a dark ink colour.`;

function briefText(b: Brief) {
  const kind = b.kind === "song" ? "song / music release" : "AI short film";
  return [
    `Release type: ${kind}`,
    `Idea: ${b.topic}`,
    b.genre && `Genre: ${b.genre}`,
    b.mood && `Mood: ${b.mood}`,
    b.artist && `Artist / studio: ${b.artist}`,
    b.audience && `Target audience: ${b.audience}`,
    `Primary platform: ${b.platform === "youtube" ? "YouTube long-form" : b.platform === "shorts" ? "YouTube Shorts" : "TikTok / Reels"}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export type GenerateResult<T> = { data: T; demo: boolean; reason?: string; model: string };

/** True when the failure means "no usable credentials", so we fall back to demo output. */
function isCredentialProblem(err: unknown) {
  if (err instanceof MissingKeyError) return true;
  if (err instanceof ApiError) {
    if (err.status === 401 || err.status === 403) return true;
    if (err.status === 400 && /api key|API_KEY/i.test(err.message)) return true;
  }
  return false;
}

class MissingKeyError extends Error {}

function apiKeyFrom(userKey?: string) {
  const key = userKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) throw new MissingKeyError("No Gemini API key configured");
  return key;
}

/** JSON Schema for Gemini's structured output, generated from the same Zod schema we validate with. */
function jsonSchema(schema: z.ZodType) {
  const { $schema, ...rest } = z.toJSONSchema(schema) as Record<string, unknown>;
  void $schema;
  return rest;
}

async function callGemini<S extends z.ZodType>(schema: S, prompt: string, userKey?: string): Promise<{ data: z.infer<S>; model: string }> {
  const ai = new GoogleGenAI({ apiKey: apiKeyFrom(userKey) });
  let lastErr: unknown;
  for (const model of MODELS) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM,
          responseMimeType: "application/json",
          responseJsonSchema: jsonSchema(schema),
          temperature: 0.9,
        },
      });
      const text = res.text;
      if (!text) {
        const reason = res.candidates?.[0]?.finishReason ?? res.promptFeedback?.blockReason;
        if (reason && /SAFETY|BLOCK|PROHIBITED/i.test(String(reason)))
          throw new GenerationError("The model declined this idea. Try rephrasing the brief.", 422);
        throw new GenerationError("The model returned an empty answer. Please try again.", 502);
      }
      let raw: unknown;
      try {
        raw = JSON.parse(text);
      } catch {
        throw new GenerationError("The model's answer was cut off. Please try again.", 502);
      }
      const parsed = schema.safeParse(raw);
      if (!parsed.success) throw new GenerationError("The model's answer didn't match the expected format. Please try again.", 502);
      return { data: parsed.data, model };
    } catch (err) {
      lastErr = err;
      // Model missing, retired or out of quota: try the next one in the list.
      if (err instanceof ApiError && (err.status === 404 || err.status === 429 || err.status === 503)) continue;
      throw err;
    }
  }
  throw lastErr;
}

export class GenerationError extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
  }
}

export async function generatePack(brief: Brief, apiKey?: string): Promise<GenerateResult<Pack>> {
  try {
    const { data, model } = await callGemini(
      PackSchema,
      `Create the full launch pack for this release.\n\n${briefText(brief)}`,
      apiKey,
    );
    return { data: normalise(data), demo: false, model };
  } catch (err) {
    if (isCredentialProblem(err)) {
      if (apiKey) throw new GenerationError("Your Gemini key was rejected. Check it in Settings, or remove it to use the studio key.", 401);
      return { data: demoPack(brief), demo: true, model: "demo", reason: "No AI credentials configured — showing demo output." };
    }
    throw toGenerationError(err);
  }
}

export async function regenerateSection(
  brief: Brief,
  section: SectionKey,
  current: Pack,
  apiKey?: string,
): Promise<GenerateResult<Partial<Pack>>> {
  const fields = SECTION_FIELDS[section];
  const previous = Object.fromEntries(fields.map((f) => [f, current[f]]));
  try {
    const { data, model } = await callGemini(
      sectionSchema(section),
      `Rewrite only these fields of the launch pack: ${fields.join(", ")}.
Give clearly different, fresher options than the previous version below, keeping the same release in mind.

${briefText(brief)}
Working title: ${current.workingTitle}

Previous version (do not repeat it):
${JSON.stringify(previous, null, 2)}`,
      apiKey,
    );
    return { data: normalise(data as Partial<Pack>), demo: false, model };
  } catch (err) {
    if (isCredentialProblem(err)) {
      if (apiKey) throw new GenerationError("Your Gemini key was rejected. Check it in Settings, or remove it to use the studio key.", 401);
      const fresh = demoPack({ ...brief, topic: brief.topic + " " + Date.now() });
      return {
        data: Object.fromEntries(fields.map((f) => [f, fresh[f]])) as Partial<Pack>,
        demo: true,
        model: "demo",
        reason: "No AI credentials configured — showing demo output.",
      };
    }
    throw toGenerationError(err);
  }
}

function toGenerationError(err: unknown) {
  if (err instanceof GenerationError) return err;
  if (err instanceof ApiError) {
    if (err.status === 429) return new GenerationError("The AI quota is used up for now. Try again in a minute.", 429);
    return new GenerationError(`AI service error (${err.status}).`, 502);
  }
  if (err instanceof TypeError && /fetch/i.test(err.message)) return new GenerationError("Could not reach the AI service.", 502);
  console.error(err);
  return new GenerationError("Something went wrong while generating.", 500);
}

/** Small clean-ups so the UI can trust the shape. */
function normalise<T extends Partial<Pack>>(p: T): T {
  const out = { ...p };
  if (out.hashtags)
    out.hashtags = Array.from(
      new Set(out.hashtags.map((h) => "#" + h.replace(/^#+/, "").replace(/\s+/g, "")).filter((h) => h.length > 1)),
    );
  if (out.tags) out.tags = Array.from(new Set(out.tags.map((t) => t.replace(/^#/, "").trim()).filter(Boolean)));
  if (out.titles) out.titles = out.titles.map((t) => ({ ...t, score: Math.max(1, Math.min(10, Math.round(t.score))) }));
  if (out.palette) {
    const hex = out.palette.filter((c) => /^#[0-9a-f]{6}$/i.test(c));
    out.palette = hex.length >= 3 ? hex.slice(0, 3) : ["#ECE9E2", "#E4572E", "#141412"];
  }
  return out;
}
