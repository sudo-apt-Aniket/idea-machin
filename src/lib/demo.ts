import type { Brief, Pack } from "./schema";

/**
 * Offline generator used when no AI credentials are configured (or the API is
 * unreachable). It keeps the live demo usable and makes the UI testable without
 * spending tokens. Output is templated, so it is clearly marked "demo" in the UI.
 */

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function pick<T>(arr: T[], seed: number, n: number): T[] {
  const out: T[] = [];
  const pool = [...arr];
  let s = seed;
  while (out.length < n && pool.length) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    out.push(pool.splice(s % pool.length, 1)[0]);
  }
  return out;
}

const cap = (s: string) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

const PALETTES = [
  ["#ECE9E2", "#E4572E", "#141412"],
  ["#E8ECEF", "#2E6FE4", "#0F1720"],
  ["#F1E9DD", "#C2410C", "#1C1917"],
  ["#E9E4F2", "#7C3AED", "#140F1F"],
  ["#E5EFE8", "#15803D", "#0E1A12"],
];

export function demoPack(brief: Brief): Pack {
  const seed = hash(brief.topic + brief.kind + brief.genre + brief.mood);
  const words = brief.topic
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3);
  const core = cap(words.slice(0, 3).join(" ") || brief.topic.slice(0, 24));
  const short = cap(words[0] ?? "Untitled");
  const mood = (brief.mood || (brief.kind === "song" ? "late-night" : "cinematic")).toLowerCase();
  const genre = brief.genre || (brief.kind === "song" ? "AI pop" : "AI short film");
  const isSong = brief.kind === "song";
  const fmt = isSong ? "Official Audio" : "AI Short Film";

  const titleBank = [
    { title: `${core} (${fmt})`, angle: "Clean and searchable: the name plus the format people look for." },
    { title: `I Made an AI ${isSong ? "Song" : "Film"} About ${core}`, angle: "Creator-led framing that YouTube's audience already clicks on." },
    { title: `${core} — but it's ${mood}`, angle: "A twist on a familiar idea creates a curiosity gap." },
    { title: `What If ${core} Had a Soundtrack?`, angle: "A question title invites the viewer to find out." },
    { title: `${short}: A ${cap(genre)} ${isSong ? "Track" : "Story"} Made With AI`, angle: "Front-loads the hook word and the genre for search." },
    { title: `Don't Watch This Alone — ${core}`, angle: "Emotional warning raises stakes; strong on mobile." },
    { title: `${core} | ${cap(mood)} ${isSong ? "Music" : "Short"} for 3AM`, angle: "Mood + time-of-day matches how people browse playlists." },
    { title: `The ${short} ${isSong ? "Song" : "Film"} Nobody Asked For (But Needed)`, angle: "Self-aware humour signals personality and rewatch value." },
    { title: `${core} in 60 Seconds`, angle: "Promises a fast payoff; doubles as a Shorts title." },
    { title: `${cap(mood)} ${core} — Visual ${isSong ? "Album" : "Poem"}`, angle: "Elevated framing for an arty audience." },
  ];
  const titles = pick(titleBank, seed, 8).map((t, i) => ({
    ...t,
    score: Math.max(5, Math.min(9, 9 - (i % 4) - ((seed >> i) & 1))),
  }));

  const slug = core.replace(/\s+/g, "");
  const hashtagBank = [
    `#${slug}`, "#AIMusic", "#AIFilm", "#AIArt", "#ShortFilm", "#NewMusic", "#MusicVideo",
    `#${cap(genre).replace(/\s+/g, "")}`, `#${cap(mood).replace(/[\s-]+/g, "")}`, "#Cinematic",
    "#GenerativeAI", "#IndieArtist", "#Storytelling", "#Shorts", "#Soundtrack", "#Visualizer",
    "#MadeWithAI", "#CreativeAI", "#FilmMaking", "#Lofi",
  ];
  const hashtags = Array.from(new Set(pick(hashtagBank, seed + 7, 15)));
  const tags = [
    core.toLowerCase(), `${core.toLowerCase()} ${isSong ? "song" : "short film"}`, `ai ${isSong ? "music" : "film"}`,
    genre.toLowerCase(), `${mood} ${isSong ? "music" : "film"}`, "ai generated", "made with ai", "new release 2026",
    isSong ? "official audio" : "ai short film", isSong ? "music video" : "cinematic short", "generative ai",
    `${short.toLowerCase()} ${isSong ? "lyrics" : "story"}`, "indie studio", "ai studio", "visualizer",
  ];

  const who = brief.artist || "[Artist / Studio]";
  const description = [
    `${core} — a ${mood} ${genre} ${isSong ? "track" : "short"} by ${who}.`,
    `${isSong ? "Turn it up" : "Watch till the end"}: the last moment changes everything.`,
    "",
    `${brief.topic.trim()}`,
    `We built this ${isSong ? "song" : "film"} in our AI studio, mixing generated visuals, sound and a human edit to tell one small story well.`,
    "",
    "CREDITS",
    `${isSong ? "Music" : "Director"}: ${who}`,
    `${isSong ? "Lyrics" : "Script"}: [Name]`,
    `${isSong ? "Mix & master" : "Edit & sound"}: [Name]`,
    "Visuals: [Tool / Name]",
    "",
    "00:00 Intro",
    `00:${isSong ? "35" : "20"} ${isSong ? "Verse" : "The turn"}`,
    `01:${isSong ? "10" : "05"} ${isSong ? "Chorus" : "Ending"}`,
    "",
    `Subscribe for a new AI ${isSong ? "song" : "film"} every week. Tell us what we should make next 👇`,
  ].join("\n");

  return {
    workingTitle: core,
    tagline: `${cap(mood)} ${isSong ? "sound" : "story"}, made by humans and machines.`,
    titles,
    description,
    shortCaption: `${core} — ${mood} ${isSong ? "audio" : "short"} made with AI ✨ ${hashtags.slice(0, 3).join(" ")}`.slice(0, 150),
    hashtags,
    tags,
    thumbnailTexts: pick([`${short.toUpperCase()}?`, "WAIT FOR IT", "MADE BY AI", "3AM FEELING", "DON'T SKIP", "IT'S REAL"], seed, 4),
    thumbnailPrompt: `Cinematic YouTube thumbnail for "${core}", ${mood} ${genre} mood, single striking subject on the left third, bold negative space on the right for text, dramatic rim lighting, shallow depth of field, 35mm lens, film grain, rich contrast, colour palette of warm orange and deep charcoal, hyper-detailed, editorial poster style --ar 16:9`,
    coverArtPrompt: `Minimal Swiss-style cover art for "${core}", ${mood} atmosphere, large abstract shape, textured off-white paper background, one vivid orange accent, subtle grain, clean typographic layout space, gallery print quality --ar 1:1`,
    pinnedComment: `Thanks for watching ${core}! 🎬 Which moment hit hardest? Drop a timestamp and we'll pick next week's ${isSong ? "song" : "film"} topic from the replies.`,
    palette: PALETTES[seed % PALETTES.length],
  };
}
