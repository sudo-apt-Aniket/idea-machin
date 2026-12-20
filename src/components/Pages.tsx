"use client";

import { motion, type Variants } from "framer-motion";
import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import type { Credit, Generation, LinkItem, SectionKey } from "@/lib/schema";
import { download, encodeShare, fullYouTubePack, slugify, toMarkdown } from "@/lib/format";
import { CopyButton, toast } from "./ui";
import { CoverArt, ThumbnailMock } from "./Art";
import { ArrowRight, Download, External, Link as LinkIcon, Plus, Refresh, Trash } from "./icons";

export type PageProps = {
  gen: Generation;
  n: number;
  total: number;
  go: (i: number) => void;
  regen: (s: SectionKey) => void;
  busy: SectionKey | "all" | null;
  update: (g: Generation) => void;
};

export const PAGE_TITLES = [
  "Cover",
  "Contents",
  "Titles",
  "Description",
  "Hashtags & tags",
  "Thumbnail",
  "Shorts & community",
  "Release card",
];

/* ---------- Shared motion ---------- */

const list: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 380, damping: 30 } },
};

function Shell({
  n,
  total,
  title,
  actions,
  children,
  busy,
}: {
  n: number;
  total: number;
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  busy?: boolean;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3 px-7 pt-6 sm:px-9">
        <span className="font-mono text-[11px] font-semibold tracking-wide">
          {n}/{total}
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">{actions}</div>
      </div>
      <h2 className="px-7 pt-3 text-[2.15rem] font-normal leading-none tracking-[-0.035em] sm:px-9 sm:text-[2.5rem]">{title}</h2>
      <div className="mx-7 mt-4 border-t border-paper-ink/80 sm:mx-9" />
      <div className="page-scroll relative min-h-0 flex-1 overflow-y-auto px-7 pb-7 pt-4 sm:px-9">
        {busy ? <Skeleton /> : children}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 pt-2">
      {[90, 70, 84, 60, 76, 50].map((w, i) => (
        <div key={i} className="space-y-1.5">
          <div className="skeleton h-4" style={{ width: `${w}%` }} />
          <div className="skeleton h-2.5" style={{ width: `${w - 25}%` }} />
        </div>
      ))}
    </div>
  );
}

function RegenButton({ onClick, busy }: { onClick: () => void; busy: boolean }) {
  return (
    <button className="pbtn pbtn-accent" onClick={onClick} disabled={busy} title="Get fresh options for this section only">
      <motion.span animate={busy ? { rotate: 360 } : { rotate: 0 }} transition={busy ? { repeat: Infinity, duration: 0.9, ease: "linear" } : {}} className="inline-flex">
        <Refresh size={12} />
      </motion.span>
      {busy ? "Rewriting" : "Regenerate"}
    </button>
  );
}

/* ---------- 1. Cover ---------- */

export function CoverPage({ gen, n, total, go }: PageProps) {
  const p = gen.pack;
  const best = [...p.titles].sort((a, b) => b.score - a.score)[0];
  const date = new Date(gen.createdAt);
  const week = date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const issue = String((gen.createdAt % 97) + 1).padStart(2, "0");
  const [, accent, ink] = p.palette;
  const title = p.workingTitle;

  return (
    <div className="relative h-full overflow-hidden" style={{ containerType: "inline-size" }}>
      <span className="absolute left-7 top-6 font-mono text-[11px] font-semibold sm:left-9">
        {n}/{total}
      </span>

      {/* Giant vertical title, the signature of the layout */}
      <motion.div
        key={gen.id + title}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.05 }}
        className="absolute bottom-[7%] left-[6%] font-semibold leading-[0.78] tracking-[-0.055em]"
        style={{
          color: accent,
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
          fontSize: `min(${Math.min(26, 150 / Math.max(title.length, 5))}cqw, 10rem)`,
          whiteSpace: "nowrap",
          maxHeight: "86%",
        }}
      >
        {title}
      </motion.div>

      <div className="absolute right-[7%] top-6 flex items-end gap-3 text-right">
        <div className="text-[9.5px] leading-tight">
          Week of {week}
          <br />
          {gen.brief.kind === "song" ? "Song launch pack" : "Film launch pack"}
        </div>
        <div className="text-[1.9rem] font-normal leading-none tracking-[-0.04em]">Issue {issue}</div>
      </div>

      <motion.div
        variants={list}
        initial="hidden"
        animate="show"
        key={gen.id}
        className="absolute left-[38%] right-[7%] top-[16%]"
      >
        <motion.h3 variants={item} className="text-[clamp(1.5rem,6.2cqw,2.4rem)] font-normal leading-[0.98] tracking-[-0.04em]">
          {p.tagline}
        </motion.h3>
        <motion.button variants={item} onClick={() => go(2)} className="mt-2 text-[11px] font-medium text-accent hover:underline">
          See all {p.titles.length} titles on page 3 →
        </motion.button>
      </motion.div>

      {/* Composition: blocks, sun, and a YouTube card mock-up */}
      <div className="absolute right-0 top-[46%] h-[34%] w-[40%]" style={{ background: ink, opacity: 0.12 }} />
      <div className="absolute right-[30%] top-[41%] h-[15%] w-[6%]" style={{ background: "#8fb5a6", opacity: 0.8 }} />
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.25 }}
        className="absolute right-[2%] top-[49%] aspect-square w-[34%] rounded-full"
        style={{ background: accent }}
      />
      <motion.div
        initial={{ y: 40, opacity: 0, rotate: 4 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 140, damping: 18, delay: 0.35 }}
        className="absolute right-[8%] top-[46%] w-[31%] rounded-[14px] border-[3px] border-black bg-[#121211] p-[2.2%] text-white shadow-2xl"
      >
        <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-white/20" />
        <div className="text-[7px] font-semibold tracking-wide text-white/70">▶ {({ youtube: "YOUTUBE", shorts: "YOUTUBE SHORTS", tiktok: "TIKTOK / REELS" } as const)[gen.brief.platform]} · NEW</div>
        <div className="mt-1.5 overflow-hidden rounded-[3px]">
          <ThumbnailMock gen={gen} text={p.thumbnailTexts[0] ?? ""} />
        </div>
        <div className="mt-1.5 line-clamp-2 text-[8.5px] font-semibold leading-tight">{best?.title}</div>
        <div className="mt-0.5 text-[7px] text-white/50">{gen.brief.artist || "Your channel"} · just now</div>
        <div className="mt-2 h-[3px] rounded bg-white/15">
          <motion.div
            className="h-full rounded"
            style={{ background: accent }}
            initial={{ width: 0 }}
            animate={{ width: `${(best?.score ?? 7) * 10}%` }}
            transition={{ delay: 0.8, duration: 1.1, ease: "easeOut" }}
          />
        </div>
        <div className="mt-1 text-[6.5px] text-white/50">Click appeal {best?.score}/10</div>
      </motion.div>

      <motion.div variants={list} initial="hidden" animate="show" key={gen.id + "toc"} className="absolute bottom-[7%] left-[38%] w-[30%] space-y-3">
        {[
          ["The description", 4],
          ["Thumbnail & prompts", 6],
        ].map(([label, page]) => (
          <motion.button key={label} variants={item} onClick={() => go((page as number) - 1)} className="block w-full border-t border-paper-ink/60 pt-1.5 text-left">
            <span className="block text-[12px] leading-tight">{label}</span>
            <span className="text-[10.5px] font-medium text-accent">Page {page} →</span>
          </motion.button>
        ))}
      </motion.div>
      <span className="absolute bottom-3 right-4 text-[9px] uppercase tracking-[0.2em] opacity-40">
        {gen.demo ? "Demo output" : "Made with Idea Machine"}
      </span>
    </div>
  );
}

/* ---------- 2. Contents ---------- */

export function ContentsPage({ gen, n, total, go }: PageProps) {
  const b = gen.brief;
  return (
    <Shell n={n} total={total} title="Contents">
      <motion.ul variants={list} initial="hidden" animate="show" key={gen.id} className="-mt-2">
        {PAGE_TITLES.map((t, i) =>
          i < 2 ? null : (
            <motion.li variants={item} key={t}>
              <button onClick={() => go(i)} className="group flex w-full items-baseline gap-5 border-b border-paper-ink/25 py-2 text-left">
                <span className="w-8 text-[1.7rem] font-light leading-none tracking-tight text-accent">{i + 1}</span>
                <span className="flex-1 text-[15px] transition-transform group-hover:translate-x-1">{t}</span>
                <span className="text-[11px] text-accent opacity-0 transition-opacity group-hover:opacity-100">Go →</span>
              </button>
            </motion.li>
          ),
        )}
      </motion.ul>
      <div className="mt-7 border-t-2 border-paper-ink pt-3 text-[11.5px] leading-[1.45] sm:columns-2 sm:gap-6">
        <p>
          <b>The brief.</b> {b.topic}
        </p>
        <p className="mt-2">
          {b.genre && <>Genre: {b.genre}. </>}
          {b.mood && <>Mood: {b.mood}. </>}
          {b.artist && <>By {b.artist}. </>}
          Made for {b.platform === "youtube" ? "YouTube" : b.platform === "shorts" ? "YouTube Shorts" : "TikTok & Reels"}.
        </p>
        <p className="mt-2 opacity-75">
          Everything in this issue can be copied with one click, rewritten section by section, and exported as Markdown, JSON or a release card.
        </p>
      </div>
    </Shell>
  );
}

/* ---------- 3. Titles ---------- */

function CharMeter({ len }: { len: number }) {
  const pct = Math.min(100, (len / 100) * 100);
  const color = len <= 60 ? "#3f8f5f" : len <= 70 ? "#c98a1a" : "#c0392b";
  return (
    <div className="flex items-center gap-1.5" title="YouTube cuts titles around 60 characters on mobile">
      <div className="relative h-[3px] w-14 bg-paper-ink/15">
        <div className="absolute inset-y-0 left-0" style={{ width: `${pct}%`, background: color }} />
        <div className="absolute -top-0.5 h-[7px] w-px bg-paper-ink/60" style={{ left: "60%" }} />
      </div>
      <span className="font-mono text-[10px]" style={{ color }}>
        {len}
      </span>
    </div>
  );
}

export function TitlesPage({ gen, n, total, regen, busy }: PageProps) {
  const titles = [...gen.pack.titles].sort((a, b) => b.score - a.score);
  return (
    <Shell
      n={n}
      total={total}
      title="Titles"
      busy={busy === "titles"}
      actions={
        <>
          <CopyButton text={titles.map((t) => t.title).join("\n")} label="Copy all" toastMsg="All titles copied" />
          <RegenButton onClick={() => regen("titles")} busy={busy === "titles"} />
        </>
      }
    >
      <motion.ol variants={list} initial="hidden" animate="show" key={gen.id + titles[0]?.title}>
        {titles.map((t, i) => (
          <motion.li variants={item} key={t.title} className="group flex gap-4 border-b border-paper-ink/20 py-2.5">
            <span className="w-6 pt-0.5 text-xl font-light leading-none text-accent">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium leading-snug tracking-[-0.01em]">{t.title}</div>
              <div className="mt-0.5 text-[11.5px] leading-snug opacity-65">{t.angle}</div>
              <div className="mt-1.5 flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="flex gap-[2px]">
                    {Array.from({ length: 10 }).map((_, k) => (
                      <motion.span
                        key={k}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ delay: 0.2 + i * 0.04 + k * 0.02 }}
                        className="h-2 w-[3px] origin-bottom"
                        style={{ background: k < t.score ? "var(--accent)" : "rgba(0,0,0,.12)" }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[10px]">{t.score}/10</span>
                </div>
                <CharMeter len={t.title.length} />
              </div>
            </div>
            <div className="opacity-60 transition-opacity group-hover:opacity-100">
              <CopyButton text={t.title} iconOnly label="Copy title" toastMsg="Title copied" />
            </div>
          </motion.li>
        ))}
      </motion.ol>
      <p className="mt-3 text-[10.5px] opacity-55">Sorted by click appeal. The tick on each bar marks 60 characters, where YouTube cuts titles on phones.</p>
    </Shell>
  );
}

/* ---------- 4. Description ---------- */

export function DescriptionPage({ gen, n, total, regen, busy }: PageProps) {
  const d = gen.pack.description;
  return (
    <Shell
      n={n}
      total={total}
      title="Description"
      busy={busy === "description"}
      actions={
        <>
          <CopyButton text={d} toastMsg="Description copied" />
          <RegenButton onClick={() => regen("description")} busy={busy === "description"} />
        </>
      }
    >
      <motion.div
        key={gen.id + d.length}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="whitespace-pre-wrap text-[13px] leading-[1.55]"
      >
        {d.split("\n").map((line, i) =>
          i < 2 ? (
            <span key={i} className="block text-[15px] font-medium leading-snug tracking-[-0.01em]">
              {line}
            </span>
          ) : /^[A-Z &]{4,}$/.test(line.trim()) ? (
            <span key={i} className="mt-1 block text-[10.5px] font-semibold tracking-[0.18em] text-accent">
              {line}
            </span>
          ) : (
            <span key={i} className="block min-h-[0.8em]">
              {line.split(/(\[[^\]]+\])/).map((part, k) =>
                /^\[.*\]$/.test(part) ? (
                  <mark key={k} className="rounded-[2px] bg-accent/15 px-0.5 text-accent">
                    {part}
                  </mark>
                ) : (
                  part
                ),
              )}
            </span>
          ),
        )}
      </motion.div>
      <div className="mt-4 flex gap-4 border-t border-paper-ink/20 pt-2 font-mono text-[10px] opacity-60">
        <span>{d.length} / 5000 chars</span>
        <span>{d.split(/\s+/).filter(Boolean).length} words</span>
        <span>[brackets] = fill in</span>
      </div>
    </Shell>
  );
}

/* ---------- 5. Hashtags ---------- */

export function HashtagsPage({ gen, n, total, regen, busy }: PageProps) {
  const p = gen.pack;
  return (
    <Shell
      n={n}
      total={total}
      title="Hashtags & tags"
      busy={busy === "hashtags"}
      actions={<RegenButton onClick={() => regen("hashtags")} busy={busy === "hashtags"} />}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold tracking-[0.18em] text-accent">HASHTAGS · {p.hashtags.length}</span>
        <CopyButton text={p.hashtags.join(" ")} label="Copy hashtags" toastMsg="Hashtags copied" />
      </div>
      <motion.div variants={list} initial="hidden" animate="show" key={gen.id + p.hashtags[0]} className="flex flex-wrap gap-1.5">
        {p.hashtags.map((h, i) => (
          <motion.span
            variants={item}
            key={h}
            className={`rounded-[3px] px-2 py-1 text-[12.5px] ${i < 3 ? "bg-accent text-white" : "bg-paper-ink/[0.07]"}`}
          >
            {h}
          </motion.span>
        ))}
      </motion.div>
      <p className="mt-2 text-[10.5px] opacity-55">The first three (orange) show above your title on YouTube; put them in the description.</p>

      <div className="mb-2 mt-6 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold tracking-[0.18em] text-accent">YOUTUBE TAGS · {p.tags.join(",").length}/500</span>
        <CopyButton text={p.tags.join(", ")} label="Copy tags" toastMsg="Tags copied, paste into YouTube Studio" />
      </div>
      <motion.div variants={list} initial="hidden" animate="show" key={gen.id + p.tags[0]} className="flex flex-wrap gap-1.5">
        {p.tags.map((t) => (
          <motion.span variants={item} key={t} className="rounded-[3px] border border-paper-ink/20 px-2 py-0.5 text-[12px]">
            {t}
          </motion.span>
        ))}
      </motion.div>
    </Shell>
  );
}

/* ---------- 6. Thumbnail ---------- */

export function ThumbnailPage({ gen, n, total, regen, busy }: PageProps) {
  const p = gen.pack;
  const [pick, setTi] = useState(0);
  const ti = pick < p.thumbnailTexts.length ? pick : 0;
  return (
    <Shell
      n={n}
      total={total}
      title="Thumbnail"
      busy={busy === "thumbnail"}
      actions={<RegenButton onClick={() => regen("thumbnail")} busy={busy === "thumbnail"} />}
    >
      <motion.div key={ti + gen.id} initial={{ opacity: 0.4, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }}>
        <ThumbnailMock gen={gen} text={p.thumbnailTexts[ti] ?? ""} />
      </motion.div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {p.thumbnailTexts.map((t, i) => (
          <button
            key={t}
            onClick={() => setTi(i)}
            className={`rounded-[3px] px-2 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
              i === ti ? "bg-paper-ink text-paper" : "bg-paper-ink/[0.07] hover:bg-paper-ink/15"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <PromptBlock label="THUMBNAIL PROMPT · MIDJOURNEY / IMAGEN" text={p.thumbnailPrompt} />
      <PromptBlock label="COVER ART PROMPT" text={p.coverArtPrompt} />
    </Shell>
  );
}

function PromptBlock({ label, text }: { label: string; text: string }) {
  return (
    <div className="mt-5">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold tracking-[0.18em] text-accent">{label}</span>
        <CopyButton text={text} label="Copy prompt" toastMsg="Prompt copied" />
      </div>
      <p className="rounded-[3px] bg-paper-ink px-3 py-2.5 font-mono text-[11px] leading-[1.55] text-paper/90">{text}</p>
    </div>
  );
}

/* ---------- 7. Shorts & community ---------- */

export function ExtrasPage({ gen, n, total, regen, busy }: PageProps) {
  const p = gen.pack;
  return (
    <Shell
      n={n}
      total={total}
      title="Shorts & community"
      busy={busy === "extras"}
      actions={<RegenButton onClick={() => regen("extras")} busy={busy === "extras"} />}
    >
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold tracking-[0.18em] text-accent">SHORTS / REELS CAPTION · {p.shortCaption.length}</span>
        <CopyButton text={p.shortCaption} toastMsg="Caption copied" />
      </div>
      <p className="text-[19px] font-normal leading-[1.25] tracking-[-0.02em]">{p.shortCaption}</p>

      <div className="mb-1.5 mt-7 flex items-center justify-between">
        <span className="text-[10.5px] font-semibold tracking-[0.18em] text-accent">PINNED COMMENT</span>
        <CopyButton text={p.pinnedComment} toastMsg="Comment copied" />
      </div>
      <div className="flex gap-3 rounded-[4px] bg-paper-ink/[0.05] p-3">
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-white">
          {(gen.brief.artist || "IM").slice(0, 2).toUpperCase()}
        </div>
        <div className="text-[13px] leading-snug">
          <div className="mb-0.5 text-[11px] font-semibold">
            @{slugify(gen.brief.artist || "yourchannel")} <span className="ml-1 rounded-sm bg-paper-ink/10 px-1 text-[9px] font-medium">📌 Pinned</span>
          </div>
          {p.pinnedComment}
        </div>
      </div>

      <div className="mt-7 text-[10.5px] font-semibold tracking-[0.18em] text-accent">PALETTE</div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {p.palette.map((c, i) => (
          <button
            key={c + i}
            onClick={() => {
              navigator.clipboard?.writeText(c);
              toast(`${c} copied`);
            }}
            className="group text-left"
          >
            <motion.div initial={{ height: 0 }} animate={{ height: 56 }} transition={{ delay: 0.1 * i }} className="rounded-[3px] border border-paper-ink/15" style={{ background: c }} />
            <div className="mt-1 font-mono text-[10.5px]">{c}</div>
            <div className="text-[10px] opacity-55">{["Background", "Accent", "Ink"][i]}</div>
          </button>
        ))}
      </div>
    </Shell>
  );
}

/* ---------- 8. Release card + exports + release page ---------- */

export function ReleasePage({ gen, n, total, update }: PageProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const credits = gen.credits ?? [];
  const links = gen.links ?? [];
  const isSample = gen.id === "sample";

  const setCredits = (c: Credit[]) => update({ ...gen, credits: c });
  const setLinks = (l: LinkItem[]) => update({ ...gen, links: l });

  async function exportPng() {
    if (!cardRef.current) return;
    setExporting(true);
    try {
      const url = await toPng(cardRef.current, {
        pixelRatio: 1080 / cardRef.current.offsetWidth,
        cacheBust: true,
        backgroundColor: gen.pack.palette[0],
        // The CSS grain overlay doesn't survive rasterising (it turns into a grey film), so leave it out.
        filter: (node) => !(node instanceof HTMLElement && node.hasAttribute("data-export-skip")),
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slugify(gen.pack.workingTitle)}-release-card.png`;
      a.click();
      toast("Release card downloaded");
    } catch {
      toast("Could not render the PNG");
    } finally {
      setExporting(false);
    }
  }

  async function openReleasePage() {
    const code = await encodeShare(gen);
    window.open(`/r#${code}`, "_blank");
  }
  async function copyReleaseLink() {
    const code = await encodeShare(gen);
    await navigator.clipboard.writeText(`${location.origin}/r#${code}`);
    toast("Shareable release link copied");
  }

  return (
    <Shell n={n} total={total} title="Release card">
      <div className="grid gap-5 sm:grid-cols-[1fr_1.05fr]">
        <div>
          <CoverArt ref={cardRef} gen={gen} className="rounded-[2px] shadow-lg" />
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <button className="pbtn justify-center" onClick={exportPng} disabled={exporting}>
              <Download size={12} /> {exporting ? "Rendering…" : "PNG card"}
            </button>
            <button className="pbtn justify-center" onClick={() => download(`${slugify(gen.pack.workingTitle)}.md`, toMarkdown(gen), "text/markdown")}>
              <Download size={12} /> Markdown
            </button>
            <button className="pbtn justify-center" onClick={() => download(`${slugify(gen.pack.workingTitle)}.json`, JSON.stringify(gen, null, 2), "application/json")}>
              <Download size={12} /> JSON
            </button>
            <CopyButton className="pbtn justify-center" text={fullYouTubePack(gen.pack)} label="Full pack" toastMsg="Full YouTube pack copied" />
          </div>
        </div>

        <div className="min-w-0">
          <div className="text-[10.5px] font-semibold tracking-[0.18em] text-accent">RELEASE PAGE</div>
          <p className="mt-1 text-[11.5px] leading-snug opacity-70">
            A one-page site for this release: cover, player, credits and links. The page lives in its link, so there is nothing to host.
          </p>

          <label className="mt-3 block text-[10.5px] font-semibold">Video / trailer URL</label>
          <input
            className="mt-1 w-full rounded-[3px] border border-paper-ink/20 bg-white/50 px-2 py-1.5 text-[12px] outline-none focus:border-accent"
            placeholder="https://youtu.be/…"
            value={gen.videoUrl ?? ""}
            onChange={(e) => update({ ...gen, videoUrl: e.target.value })}
          />

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10.5px] font-semibold">Credits</span>
            <button className="text-accent" onClick={() => setCredits([...credits, { role: "", name: "" }])} title="Add credit">
              <Plus size={14} />
            </button>
          </div>
          <div className="mt-1 space-y-1">
            {credits.map((c, i) => (
              <Row
                key={i}
                a={c.role}
                b={c.name}
                pa="Role"
                pb="Name"
                onA={(v) => setCredits(credits.map((x, k) => (k === i ? { ...x, role: v } : x)))}
                onB={(v) => setCredits(credits.map((x, k) => (k === i ? { ...x, name: v } : x)))}
                onDel={() => setCredits(credits.filter((_, k) => k !== i))}
              />
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10.5px] font-semibold">Links</span>
            <button className="text-accent" onClick={() => setLinks([...links, { label: "", url: "" }])} title="Add link">
              <Plus size={14} />
            </button>
          </div>
          <div className="mt-1 space-y-1">
            {links.map((l, i) => (
              <Row
                key={i}
                a={l.label}
                b={l.url}
                pa="Spotify"
                pb="https://…"
                onA={(v) => setLinks(links.map((x, k) => (k === i ? { ...x, label: v } : x)))}
                onB={(v) => setLinks(links.map((x, k) => (k === i ? { ...x, url: v } : x)))}
                onDel={() => setLinks(links.filter((_, k) => k !== i))}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            <button className="pbtn pbtn-accent" onClick={openReleasePage}>
              <External size={12} /> Open release page
            </button>
            <button className="pbtn" onClick={copyReleaseLink}>
              <LinkIcon size={12} /> Copy link
            </button>
          </div>
          {isSample && <p className="mt-2 text-[10px] opacity-50">Edits to the sample aren&apos;t saved. Generate your own issue to keep them.</p>}
        </div>
      </div>
      <div className="mt-6 flex items-center gap-2 border-t border-paper-ink/20 pt-2 text-[10.5px] opacity-55">
        <ArrowRight size={11} /> Tip: “Full pack” copies every field in YouTube Studio order.
      </div>
    </Shell>
  );
}

function Row({
  a,
  b,
  pa,
  pb,
  onA,
  onB,
  onDel,
}: {
  a: string;
  b: string;
  pa: string;
  pb: string;
  onA: (v: string) => void;
  onB: (v: string) => void;
  onDel: () => void;
}) {
  const cls = "min-w-0 rounded-[3px] border border-paper-ink/20 bg-white/50 px-2 py-1 text-[12px] outline-none focus:border-accent";
  return (
    <div className="flex gap-1">
      <input className={`${cls} w-[38%]`} placeholder={pa} value={a} onChange={(e) => onA(e.target.value)} />
      <input className={`${cls} flex-1`} placeholder={pb} value={b} onChange={(e) => onB(e.target.value)} />
      <button className="px-1 opacity-50 hover:text-accent hover:opacity-100" onClick={onDel} title="Remove">
        <Trash size={13} />
      </button>
    </div>
  );
}

export const PAGES = [CoverPage, ContentsPage, TitlesPage, DescriptionPage, HashtagsPage, ThumbnailPage, ExtrasPage, ReleasePage];
