import { z } from "zod";

/* ---------- Brief (what the user types) ---------- */

export const KINDS = ["song", "film"] as const;
export const PLATFORMS = ["youtube", "shorts", "tiktok"] as const;

export const BriefSchema = z.object({
  kind: z.enum(KINDS),
  topic: z.string().trim().min(3, "Give the idea at least a few words").max(600),
  genre: z.string().trim().max(80).optional().default(""),
  mood: z.string().trim().max(80).optional().default(""),
  platform: z.enum(PLATFORMS).default("youtube"),
  artist: z.string().trim().max(80).optional().default(""),
  audience: z.string().trim().max(120).optional().default(""),
});
export type Brief = z.infer<typeof BriefSchema>;

/* ---------- Pack (what the AI gives back) ---------- */

export const TitleSchema = z.object({
  title: z.string().describe("The YouTube title. Aim for 40-60 characters, never above 100."),
  angle: z.string().describe("One short sentence on why this title earns the click."),
  score: z.number().describe("Honest click-appeal estimate from 1 to 10."),
});

export const PackSchema = z.object({
  workingTitle: z.string().describe("A short, punchy name for the release itself (2-4 words)."),
  tagline: z.string().describe("One-line poster tagline for the release, under 12 words."),
  titles: z.array(TitleSchema).describe("Exactly 8 distinct YouTube title options, varied in angle."),
  description: z
    .string()
    .describe(
      "Full YouTube description, plain text with line breaks: a 2-line hook, a short paragraph about the work, a credits block with [placeholders], 3 timestamp lines if they make sense, and a call to action.",
    ),
  shortCaption: z.string().describe("Caption for Shorts / TikTok / Reels, under 150 characters, with 2-3 hashtags."),
  hashtags: z.array(z.string()).describe("15 hashtags, each starting with #, no spaces, mixing broad and niche."),
  tags: z.array(z.string()).describe("15 YouTube keyword tags (no #), search-friendly phrases."),
  thumbnailTexts: z.array(z.string()).describe("4 thumbnail overlay texts, 1-4 words each, high contrast hooks."),
  thumbnailPrompt: z
    .string()
    .describe(
      "A ready-to-paste Midjourney / Imagen prompt for a 16:9 YouTube thumbnail: subject, composition, lighting, lens, colour palette, style. End with ' --ar 16:9'.",
    ),
  coverArtPrompt: z
    .string()
    .describe("A ready-to-paste image prompt for 1:1 cover art / poster. End with ' --ar 1:1'."),
  pinnedComment: z.string().describe("A friendly pinned comment from the creator that sparks replies."),
  palette: z.array(z.string()).describe("Exactly 3 hex colours (like #E4572E) that fit the mood: background, accent, ink."),
});
export type Pack = z.infer<typeof PackSchema>;

/* Sections that can be regenerated one at a time */
export const SECTION_KEYS = [
  "titles",
  "description",
  "hashtags",
  "thumbnail",
  "extras",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_FIELDS: Record<SectionKey, (keyof Pack)[]> = {
  titles: ["titles"],
  description: ["description"],
  hashtags: ["hashtags", "tags"],
  thumbnail: ["thumbnailTexts", "thumbnailPrompt", "coverArtPrompt"],
  extras: ["shortCaption", "pinnedComment"],
};

export function sectionSchema(section: SectionKey) {
  const mask = Object.fromEntries(SECTION_FIELDS[section].map((k) => [k, true])) as Record<
    keyof Pack,
    true
  >;
  return PackSchema.pick(mask);
}

/* ---------- Saved generation (history item) ---------- */

export type Generation = {
  id: string;
  createdAt: number;
  brief: Brief;
  pack: Pack;
  demo: boolean;
  credits?: Credit[];
  videoUrl?: string;
  links?: LinkItem[];
};

export type Credit = { role: string; name: string };
export type LinkItem = { label: string; url: string };
