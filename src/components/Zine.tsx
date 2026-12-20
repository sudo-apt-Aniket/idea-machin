"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Generation, SectionKey } from "@/lib/schema";
import { PAGES, PAGE_TITLES } from "./Pages";
import { ArrowLeft, ArrowRight, Spark } from "./icons";

const STEPS = [
  "Reading the brief",
  "Setting type for 8 titles",
  "Writing the description",
  "Picking hashtags",
  "Sketching the thumbnail",
  "Mixing the palette",
  "Binding the issue",
];

export function Zine({
  gen,
  index,
  setIndex,
  busy,
  regen,
  update,
}: {
  gen: Generation;
  index: number;
  setIndex: (i: number) => void;
  busy: SectionKey | "all" | null;
  regen: (s: SectionKey) => void;
  update: (g: Generation) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 1000, h: 760 });
  const total = PAGES.length;

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Page size follows the paper ratio of the reference layout, bounded by the viewport.
  const pageH = Math.max(520, Math.min(box.h - 60, 780));
  const pageW = Math.min(pageH * 0.74, box.w - 32);
  const gap = Math.max(18, pageW * 0.045);
  const offset = box.w < 700 ? (box.w - pageW) / 2 : Math.max(16, (box.w - pageW) / 2 - pageW * 0.18);
  const x = offset - index * (pageW + gap);

  const go = (i: number) => setIndex(Math.max(0, Math.min(total - 1, i)));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={wrap} className="relative min-h-0 flex-1 overflow-hidden" style={{ touchAction: "pan-y" }}>
        <motion.div
          className="absolute left-0 top-1/2 flex"
          style={{ gap, y: "-50%" }}
          animate={{ x }}
          transition={{ type: "spring", stiffness: 210, damping: 30, mass: 0.9 }}
          onPanEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 70 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) {
              go(index + (info.offset.x < 0 ? 1 : -1));
            }
          }}
        >
          {PAGES.map((Page, i) => {
            const active = i === index;
            const near = Math.abs(i - index) <= 1;
            return (
              <motion.div
                key={i}
                className="paper relative shrink-0 overflow-hidden rounded-[3px]"
                style={{ width: pageW, height: pageH }}
                animate={{
                  scale: active ? 1 : 0.955,
                  opacity: active ? 1 : near ? 0.82 : 0.45,
                  rotateY: active ? 0 : i < index ? 8 : -8,
                }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
                onClick={() => !active && go(i)}
              >
                {/* Render neighbours fully; far pages get a cheap placeholder. */}
                {busy === "all" ? (
                  <Printing n={i + 1} total={total} title={PAGE_TITLES[i]} active={active} />
                ) : Math.abs(i - index) <= 2 ? (
                  <div className={`h-full ${active ? "" : "pointer-events-none select-none"}`}>
                    <Page gen={gen} n={i + 1} total={total} go={go} regen={regen} busy={busy} update={update} />
                  </div>
                ) : (
                  <div className="p-8 font-mono text-[11px]">
                    {i + 1}/{total}
                  </div>
                )}
                {!active && <div className="absolute inset-0 cursor-pointer" />}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Arrows */}
        <button
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="btn btn-square absolute left-3 top-1/2 z-10 -translate-y-1/2 bg-black/60 backdrop-blur disabled:opacity-0"
          aria-label="Previous page"
        >
          <ArrowLeft />
        </button>
        <button
          onClick={() => go(index + 1)}
          disabled={index === total - 1}
          className="btn btn-square absolute right-3 top-1/2 z-10 -translate-y-1/2 bg-black/60 backdrop-blur disabled:opacity-0"
          aria-label="Next page"
        >
          <ArrowRight />
        </button>
      </div>

      {/* Square page dots, like the reference */}
      <div className="flex items-center justify-center gap-[14px] pb-5 pt-4">
        {PAGES.map((_, i) => (
          <button key={i} onClick={() => go(i)} className="group relative p-1" aria-label={`Page ${i + 1}: ${PAGE_TITLES[i]}`}>
            <motion.span
              className="block h-[10px] w-[10px]"
              animate={{ backgroundColor: i === index ? "#e4572e" : "#3a3a36", scale: i === index ? 1.15 : 1 }}
              transition={{ duration: 0.2 }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-[3px] bg-panel-2 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">
              {PAGE_TITLES[i]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Printing({ n, total, title, active }: { n: number; total: number; title: string; active: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1300);
    return () => clearInterval(t);
  }, [active]);
  return (
    <div className="flex h-full flex-col px-8 pt-6">
      <span className="font-mono text-[11px] font-semibold">
        {n}/{total}
      </span>
      <div className="mt-3 text-[2.3rem] leading-none tracking-[-0.035em] opacity-30">{title}</div>
      <div className="mt-4 border-t border-paper-ink/40" />
      <div className="mt-5 space-y-4">
        {[88, 64, 79, 52, 70].map((w, i) => (
          <div key={i} className="space-y-1.5">
            <div className="skeleton h-4" style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }} />
            <div className="skeleton h-2.5" style={{ width: `${w - 28}%`, animationDelay: `${i * 0.1 + 0.05}s` }} />
          </div>
        ))}
      </div>
      {active && (
        <div className="mt-auto mb-8 flex items-center gap-3">
          <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }} className="text-accent">
            <Spark size={22} />
          </motion.span>
          <AnimatePresence mode="wait">
            <motion.span
              key={step}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="text-[14px] font-medium"
            >
              {STEPS[step]}…
            </motion.span>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
