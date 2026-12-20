"use client";

import { motion } from "framer-motion";
import { forwardRef } from "react";
import type { Brief } from "@/lib/schema";
import { PRESETS } from "@/lib/sample";
import { Spark } from "./icons";

export type BriefDraft = Omit<Brief, "genre" | "mood" | "artist" | "audience"> & {
  genre: string;
  mood: string;
  artist: string;
  audience: string;
};

export const EMPTY_BRIEF: BriefDraft = {
  kind: "song",
  topic: "",
  genre: "",
  mood: "",
  platform: "youtube",
  artist: "",
  audience: "",
};

export const BriefPanel = forwardRef<
  HTMLTextAreaElement,
  {
    draft: BriefDraft;
    setDraft: (d: BriefDraft) => void;
    onSubmit: () => void;
    loading: boolean;
    error: string | null;
  }
>(function BriefPanel({ draft, setDraft, onSubmit, loading, error }, topicRef) {
  const set = <K extends keyof BriefDraft>(k: K, v: BriefDraft[K]) => setDraft({ ...draft, [k]: v });
  const ready = draft.topic.trim().length >= 3;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (ready && !loading) onSubmit();
      }}
      className="flex flex-col gap-4"
    >
      {/* Song / Film toggle with a sliding indicator */}
      <div className="relative grid grid-cols-2 rounded-[5px] bg-panel-2 p-1 text-sm">
        <motion.div
          className="absolute inset-y-1 rounded-[4px] bg-accent"
          style={{ width: "calc(50% - 4px)" }}
          animate={{ x: draft.kind === "song" ? 0 : "100%" }}
          transition={{ type: "spring", stiffness: 500, damping: 36 }}
        />
        {(["song", "film"] as const).map((k) => (
          <button
            type="button"
            key={k}
            onClick={() => set("kind", k)}
            className={`relative z-10 py-1.5 font-medium transition-colors ${draft.kind === k ? "text-white" : "text-muted hover:text-white"}`}
          >
            {k === "song" ? "♪  Song" : "▶  Short film"}
          </button>
        ))}
      </div>

      <div>
        <label className="mb-1.5 flex items-baseline justify-between text-[12px] text-muted">
          <span>What is it about?</span>
          <span className="font-mono text-[10px]">{draft.topic.length}/600</span>
        </label>
        <textarea
          ref={topicRef}
          className="field dark-scroll min-h-[112px] resize-none leading-relaxed"
          placeholder={
            draft.kind === "song"
              ? "A synthwave love song about strangers sharing an umbrella in the first monsoon rain…"
              : "A short film about the last lighthouse keeper on a flooded Earth…"
          }
          maxLength={600}
          value={draft.topic}
          onChange={(e) => set("topic", e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              if (ready && !loading) onSubmit();
            }
          }}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              type="button"
              key={p.label}
              onClick={() => setDraft({ ...draft, kind: p.kind, topic: p.topic, genre: p.genre, mood: p.mood })}
              className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-accent hover:text-white"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Field label="Genre" value={draft.genre} onChange={(v) => set("genre", v)} placeholder={draft.kind === "song" ? "Synthwave" : "Sci-fi drama"} />
        <Field label="Mood" value={draft.mood} onChange={(v) => set("mood", v)} placeholder="Nostalgic, hopeful" />
        <Field label="Artist / studio" value={draft.artist} onChange={(v) => set("artist", v)} placeholder="Moonlit Static" />
        <Field label="Audience" value={draft.audience} onChange={(v) => set("audience", v)} placeholder="Late-night listeners" />
      </div>

      <div>
        <div className="mb-1.5 text-[12px] text-muted">Made for</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              ["youtube", "YouTube"],
              ["shorts", "Shorts"],
              ["tiktok", "TikTok / Reels"],
            ] as const
          ).map(([v, label]) => (
            <button
              type="button"
              key={v}
              onClick={() => set("platform", v)}
              className={`rounded-[4px] border py-1.5 text-[12px] transition-colors ${
                draft.platform === v ? "border-accent bg-accent/10 text-white" : "border-line text-muted hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="rounded-[4px] border border-accent/40 bg-accent/10 px-3 py-2 text-[12.5px] text-[#ffb9a3]">
          {error}
        </motion.p>
      )}

      <motion.button
        type="submit"
        disabled={!ready || loading}
        whileTap={{ scale: 0.98 }}
        className="btn btn-accent h-11 text-[15px] font-semibold disabled:cursor-not-allowed disabled:opacity-40"
      >
        <motion.span
          animate={loading ? { rotate: 360 } : { rotate: 0 }}
          transition={loading ? { repeat: Infinity, duration: 1.6, ease: "linear" } : { duration: 0.3 }}
          className="inline-flex"
        >
          <Spark size={17} />
        </motion.span>
        {loading ? "Printing your issue…" : "Generate launch pack"}
      </motion.button>
      <p className="-mt-2 text-center text-[11px] text-muted">
        <kbd className="font-mono">Ctrl</kbd> + <kbd className="font-mono">Enter</kbd> to generate · <kbd className="font-mono">←</kbd>
        <kbd className="font-mono">→</kbd> to turn pages
      </p>
    </form>
  );
});

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] text-muted">{label}</span>
      <input className="field" value={value} placeholder={placeholder} maxLength={80} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
