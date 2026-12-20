import type { Generation, Pack } from "./schema";

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/** The text a creator pastes into YouTube Studio, in field order. */
export function fullYouTubePack(p: Pack) {
  const best = [...p.titles].sort((a, b) => b.score - a.score)[0];
  return [
    `TITLE`,
    best?.title ?? p.workingTitle,
    ``,
    `ALTERNATE TITLES`,
    ...p.titles.filter((t) => t !== best).map((t) => `- ${t.title}`),
    ``,
    `DESCRIPTION`,
    p.description,
    ``,
    p.hashtags.slice(0, 3).join(" "),
    ``,
    `TAGS`,
    p.tags.join(", "),
    ``,
    `HASHTAGS`,
    p.hashtags.join(" "),
    ``,
    `SHORTS / REELS CAPTION`,
    p.shortCaption,
    ``,
    `PINNED COMMENT`,
    p.pinnedComment,
    ``,
    `THUMBNAIL TEXT`,
    p.thumbnailTexts.join(" / "),
    ``,
    `THUMBNAIL PROMPT`,
    p.thumbnailPrompt,
    ``,
    `COVER ART PROMPT`,
    p.coverArtPrompt,
  ].join("\n");
}

export function toMarkdown(g: Generation) {
  const p = g.pack;
  const lines = [
    `# ${p.workingTitle}`,
    `> ${p.tagline}`,
    ``,
    `*${g.brief.kind === "song" ? "Song" : "Short film"} · ${new Date(g.createdAt).toLocaleDateString()} · Idea Machine*`,
    ``,
    `**Brief:** ${g.brief.topic}`,
    ``,
    `## Titles`,
    ...p.titles.map((t) => `- **${t.title}** (${t.score}/10, ${t.title.length} chars) — ${t.angle}`),
    ``,
    `## Description`,
    "```",
    p.description,
    "```",
    ``,
    `## Hashtags`,
    p.hashtags.join(" "),
    ``,
    `## Tags`,
    p.tags.join(", "),
    ``,
    `## Shorts caption`,
    p.shortCaption,
    ``,
    `## Pinned comment`,
    p.pinnedComment,
    ``,
    `## Thumbnail`,
    `**Overlay text:** ${p.thumbnailTexts.join(" · ")}`,
    ``,
    "```",
    p.thumbnailPrompt,
    "```",
    ``,
    `## Cover art prompt`,
    "```",
    p.coverArtPrompt,
    "```",
    ``,
    `## Palette`,
    p.palette.join(" · "),
  ];
  if (g.credits?.length) {
    lines.push(``, `## Credits`, ...g.credits.map((c) => `- ${c.role}: ${c.name}`));
  }
  if (g.links?.length) {
    lines.push(``, `## Links`, ...g.links.map((l) => `- [${l.label}](${l.url})`));
  }
  return lines.join("\n");
}

export function download(filename: string, content: string | Blob, type = "text/plain") {
  const blob = typeof content === "string" ? new Blob([content], { type }) : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "release";
}

/* ---------- Share links: the whole release lives in the URL hash (no database) ---------- */

function toB64Url(bytes: Uint8Array) {
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string) {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

export async function encodeShare(g: Generation) {
  const json = new TextEncoder().encode(JSON.stringify(g));
  const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  const buf = new Uint8Array(await new Response(stream).arrayBuffer());
  return toB64Url(buf);
}

export async function decodeShare(s: string): Promise<Generation> {
  const stream = new Blob([fromB64Url(s)]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const text = await new Response(stream).text();
  return JSON.parse(text) as Generation;
}

export function youTubeId(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}
