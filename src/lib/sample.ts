import type { Generation } from "./schema";

/** Shown on first load so the page reads like a finished issue before anyone types. */
export const SAMPLE: Generation = {
  id: "sample",
  createdAt: Date.UTC(2026, 11, 14),
  demo: false,
  brief: {
    kind: "song",
    topic: "A synthwave love song about two strangers sharing an umbrella during the first Mumbai monsoon rain",
    genre: "Synthwave",
    mood: "Nostalgic, rainy, hopeful",
    platform: "youtube",
    artist: "Moonlit Static",
    audience: "Late-night playlist listeners, 18-30",
  },
  credits: [
    { role: "Music", name: "Moonlit Static" },
    { role: "Vocals", name: "AI voice, tuned by Riya K." },
    { role: "Visuals", name: "Studio Nine" },
  ],
  links: [
    { label: "Spotify", url: "https://open.spotify.com" },
    { label: "Apple Music", url: "https://music.apple.com" },
  ],
  videoUrl: "",
  pack: {
    workingTitle: "Neon Monsoon",
    tagline: "Two strangers, one umbrella, the first rain of June.",
    titles: [
      { title: "Neon Monsoon — Synthwave for the First Rain", score: 8, angle: "Name + genre + a moment everyone in the audience remembers." },
      { title: "We Shared an Umbrella. Then the Song Started.", score: 9, angle: "Story-first hook; the second sentence creates a curiosity gap." },
      { title: "What Mumbai Rain Sounds Like in 1986", score: 8, angle: "Time-travel framing makes a familiar place feel new." },
      { title: "I Made an AI Love Song About Monsoon Strangers", score: 7, angle: "Creator-led title; works well for the AI-curious audience." },
      { title: "Neon Monsoon (Official Audio) | Moonlit Static", score: 6, angle: "Clean and searchable for people looking for the release." },
      { title: "3AM, Marine Drive, Rain on the Windshield", score: 8, angle: "Pure vibe title that fits how playlist listeners browse." },
      { title: "The Rain Song You'll Replay All June", score: 7, angle: "Seasonal promise with rewatch intent built in." },
      { title: "Strangers Under One Umbrella | Synthwave Short", score: 7, angle: "Doubles as a Shorts title with a clear visual." },
    ],
    description:
      "Two strangers. One umbrella. The first rain of the monsoon.\nTurn the lights down and let Neon Monsoon play on loop.\n\nNeon Monsoon is a synthwave love song set on a rain-soaked Mumbai street, where a shared umbrella turns into a moment neither stranger forgets. Built in our AI studio with warm analog synths, a gated-reverb drum and a voice tuned by hand.\n\nCREDITS\nMusic: Moonlit Static\nVocals: AI voice, tuned by [Name]\nVisuals: [Studio]\nMix & master: [Name]\n\n00:00 First drops\n00:42 The umbrella\n01:58 Marine Drive chorus\n\nNew AI music every Friday. Subscribe and tell us which city we should score next 👇",
    shortCaption: "Two strangers, one umbrella, the first monsoon rain 🌧️ #Synthwave #MumbaiRain #AIMusic",
    hashtags: [
      "#Synthwave", "#AIMusic", "#NewMusic", "#MumbaiRain", "#Monsoon", "#Retrowave", "#LoveSong",
      "#NightDrive", "#RainVibes", "#80sAesthetic", "#NeonMonsoon", "#MarineDrive", "#AnalogSynth",
      "#MoonlitStatic", "#MadeWithAI",
    ],
    tags: [
      "neon monsoon", "synthwave love song", "mumbai rain song", "monsoon music", "ai music 2026",
      "retrowave", "rainy night music", "80s synth love song", "night drive playlist", "moonlit static",
      "rain aesthetic", "marine drive", "official audio", "ai generated song", "chill synthwave",
    ],
    thumbnailTexts: ["ONE UMBRELLA", "FIRST RAIN", "1986 MUMBAI?", "PRESS PLAY"],
    thumbnailPrompt:
      "Two strangers sharing a single black umbrella on a rain-soaked Mumbai street at night, seen from behind, neon signs in magenta and orange reflecting in puddles, heavy monsoon rain streaks, retro 1980s film look, anamorphic lens flare, subject on the left third with empty dark space on the right for text, cinematic, high contrast, grain --ar 16:9",
    coverArtPrompt:
      "Minimal synthwave cover art, a lone umbrella silhouette against a huge orange sun broken by horizontal rain lines, off-white textured paper background, charcoal and orange palette, Swiss poster layout, subtle print grain --ar 1:1",
    pinnedComment:
      "Thanks for listening 🌧️ Where were you when the first rain hit this year? Best answer picks the city for our next song.",
    palette: ["#ECE9E2", "#E4572E", "#141412"],
  },
};

export const PRESETS: { label: string; kind: "song" | "film"; topic: string; genre: string; mood: string }[] = [
  { label: "Lo-fi study track", kind: "song", topic: "A lo-fi beat about a robot learning to make chai in a tiny Bangalore kitchen", genre: "Lo-fi hip hop", mood: "Cosy, funny" },
  { label: "Sci-fi short", kind: "film", topic: "The last lighthouse keeper on a flooded Earth receives a signal from the old city", genre: "Sci-fi drama", mood: "Lonely, hopeful" },
  { label: "Breakup ballad", kind: "song", topic: "Deleting old voice notes from someone you loved, one by one", genre: "Indie pop ballad", mood: "Bittersweet" },
  { label: "Horror micro-film", kind: "film", topic: "A smart speaker starts answering questions nobody in the house asked", genre: "Tech horror", mood: "Creepy, slow-burn" },
];
