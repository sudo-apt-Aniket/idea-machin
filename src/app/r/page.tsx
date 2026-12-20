"use client";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Generation } from "@/lib/schema";
import { decodeShare, youTubeId } from "@/lib/format";
import { CoverArt } from "@/components/Art";
import { CopyButton, Toaster } from "@/components/ui";
import { External, Spark } from "@/components/icons";

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.08, type: "spring", stiffness: 160, damping: 22 } }),
};

/**
 * Release page: a one-page site for a song or short film. The whole release is
 * compressed into the URL hash, so the link itself is the page (no database).
 */
/** The story part of a YouTube description: stop at credits or timestamps, drop [placeholder] lines. */
function aboutText(description: string) {
  const out: string[] = [];
  for (const line of description.split("\n")) {
    const t = line.trim();
    if (/^credits\b/i.test(t) || /^\d{1,2}:\d{2}/.test(t)) break;
    if (/\[[^\]]+\]/.test(t)) continue;
    out.push(line);
  }
  return out.join("\n").trim();
}

export default function ReleasePage() {
  const [gen, setGen] = useState<Generation | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onHash = () => location.reload();
    window.addEventListener("hashchange", onHash);
    Promise.resolve(location.hash.slice(1))
      .then((code) => {
        if (!code) throw new Error("empty");
        return decodeShare(code);
      })
      .then((g) => {
        setGen(g);
        document.title = `${g.pack.workingTitle} — ${g.brief.artist || "New release"}`;
      })
      .catch(() => setFailed(true));
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (failed)
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <p className="text-lg">This release link is empty or broken.</p>
          <Link href="/" className="btn btn-accent mt-4">
            Open Idea Machine
          </Link>
        </div>
      </div>
    );
  if (!gen)
    return (
      <div className="grid min-h-screen place-items-center">
        <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }} className="text-accent">
          <Spark size={28} />
        </motion.span>
      </div>
    );

  const p = gen.pack;
  const [bg, accent, ink] = p.palette;
  const vid = youTubeId(gen.videoUrl);
  const best = [...p.titles].sort((a, b) => b.score - a.score)[0];
  const links = (gen.links ?? []).filter((l) => l.url);
  const credits = (gen.credits ?? []).filter((c) => c.name);

  return (
    <div className="min-h-screen" style={{ background: ink }}>
      <Toaster />
      <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <motion.nav initial="hidden" animate="show" variants={rise} className="mb-8 flex items-center justify-between text-[13px]" style={{ color: bg }}>
          <span className="font-semibold tracking-[-0.02em]">{gen.brief.artist || "New release"}</span>
          <span className="opacity-60">{gen.brief.kind === "song" ? "Single" : "Short film"} · {new Date(gen.createdAt).getFullYear()}</span>
        </motion.nav>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotate: -1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 90, damping: 16 }}
            className="lg:sticky lg:top-10"
          >
            <CoverArt gen={gen} className="rounded-[3px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]" />
          </motion.div>

          <div style={{ color: bg }}>
            <motion.h1 custom={0} initial="hidden" animate="show" variants={rise} className="text-[clamp(2.6rem,7vw,5.2rem)] font-semibold leading-[0.9] tracking-[-0.05em]" style={{ color: accent }}>
              {p.workingTitle}
            </motion.h1>
            <motion.p custom={1} initial="hidden" animate="show" variants={rise} className="mt-4 text-[clamp(1.2rem,2.4vw,1.6rem)] leading-tight tracking-[-0.02em]">
              {p.tagline}
            </motion.p>

            <motion.div custom={2} initial="hidden" animate="show" variants={rise} className="mt-8 overflow-hidden rounded-[4px] border" style={{ borderColor: `${bg}22` }}>
              {vid ? (
                <iframe
                  className="aspect-video w-full"
                  src={`https://www.youtube-nocookie.com/embed/${vid}`}
                  title={best?.title ?? p.workingTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="relative grid aspect-video place-items-center" style={{ background: `${bg}0d` }}>
                  <div className="text-center">
                    <motion.div
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ repeat: Infinity, duration: 2.4 }}
                      className="mx-auto grid h-16 w-16 place-items-center rounded-full text-2xl text-white"
                      style={{ background: accent }}
                    >
                      ▶
                    </motion.div>
                    <p className="mt-3 text-sm opacity-70">{gen.brief.kind === "song" ? "Video" : "Trailer"} drops soon</p>
                  </div>
                </div>
              )}
            </motion.div>

            {links.length > 0 && (
              <motion.div custom={3} initial="hidden" animate="show" variants={rise} className="mt-5 flex flex-wrap gap-2">
                {links.map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-[4px] px-4 py-2.5 text-[14px] font-medium transition-transform hover:-translate-y-0.5"
                    style={{ background: accent, color: "#fff" }}
                  >
                    {l.label || "Listen"} <External size={14} />
                  </a>
                ))}
              </motion.div>
            )}

            <motion.section custom={4} initial="hidden" animate="show" variants={rise} className="mt-10">
              <h2 className="border-b pb-2 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ borderColor: `${bg}33`, color: accent }}>
                About
              </h2>
              <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed opacity-85">{aboutText(p.description)}</p>
            </motion.section>

            {credits.length > 0 && (
              <motion.section custom={5} initial="hidden" animate="show" variants={rise} className="mt-10">
                <h2 className="border-b pb-2 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ borderColor: `${bg}33`, color: accent }}>
                  Credits
                </h2>
                <dl className="mt-1">
                  {credits.map((c, i) => (
                    <div key={i} className="flex justify-between gap-4 border-b py-2.5 text-[15px]" style={{ borderColor: `${bg}1a` }}>
                      <dt className="opacity-60">{c.role}</dt>
                      <dd className="text-right">{c.name}</dd>
                    </div>
                  ))}
                </dl>
              </motion.section>
            )}

            <motion.section custom={6} initial="hidden" animate="show" variants={rise} className="mt-10 flex flex-wrap items-center gap-2">
              {p.hashtags.slice(0, 8).map((h) => (
                <span key={h} className="text-[13px] opacity-60">
                  {h}
                </span>
              ))}
              <CopyButton
                className="ml-auto inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-[12px]"
                text={location.href}
                label="Share"
                toastMsg="Link copied"
              />
            </motion.section>
          </div>
        </div>

        <footer className="mt-16 text-center text-[11px] opacity-40" style={{ color: bg }}>
          Release page made with <Link href="/" className="underline">Idea Machine</Link>
        </footer>
      </div>
    </div>
  );
}
