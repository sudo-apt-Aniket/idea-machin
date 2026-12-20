"use client";

import { forwardRef } from "react";
import type { Generation } from "@/lib/schema";

/**
 * Generated cover art made only from CSS: the release palette, a huge vertical
 * title and a sun shape. Sizes use container units so it scales to any box and
 * exports cleanly to PNG.
 */
export const CoverArt = forwardRef<HTMLDivElement, { gen: Generation; className?: string }>(function CoverArt(
  { gen, className = "" },
  ref,
) {
  const [bg, accent, ink] = gen.pack.palette;
  const title = gen.pack.workingTitle;
  const len = Math.max(title.length, 6);
  return (
    <div
      ref={ref}
      className={`relative aspect-square overflow-hidden ${className}`}
      style={{ background: bg, color: ink, containerType: "inline-size" }}
    >
      {/* grain */}
      <div
        data-export-skip
        className="absolute inset-0 opacity-60 mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .12 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      {/* blocks + sun */}
      <div className="absolute" style={{ right: "6cqw", top: "34cqw", width: "46cqw", height: "52cqw", background: ink, opacity: 0.1 }} />
      <div
        className="absolute rounded-full"
        style={{ right: "10cqw", top: "40cqw", width: "38cqw", height: "38cqw", background: accent }}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="absolute"
          style={{ right: "8cqw", width: "42cqw", top: `${62 + i * 3.6}cqw`, height: `${0.8 + i * 0.35}cqw`, background: bg }}
        />
      ))}
      <div className="absolute" style={{ right: "44cqw", top: "28cqw", width: "8cqw", height: "22cqw", background: ink, opacity: 0.18 }} />

      {/* vertical title */}
      <div
        className="absolute font-semibold leading-[0.8] tracking-[-0.05em]"
        style={{
          left: "5cqw",
          bottom: "5cqw",
          color: accent,
          fontSize: `${Math.min(24, 150 / len)}cqw`,
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
          whiteSpace: "nowrap",
          maxHeight: "90cqw",
        }}
      >
        {title}
      </div>

      {/* top meta */}
      <div className="absolute flex justify-between" style={{ left: "6cqw", right: "6cqw", top: "6cqw", fontSize: "2.6cqw" }}>
        <span className="font-semibold uppercase tracking-[0.18em]">{gen.brief.kind === "song" ? "Single" : "Short film"}</span>
        <span className="opacity-70">{gen.brief.artist || "Idea Machine"}</span>
      </div>
      <div
        className="absolute font-medium leading-[1.05] tracking-[-0.02em]"
        style={{ left: "36cqw", right: "6cqw", top: "13cqw", fontSize: "4.4cqw" }}
      >
        {gen.pack.tagline}
      </div>
    </div>
  );
});

export function ThumbnailMock({ gen, text }: { gen: Generation; text: string }) {
  const [bg, accent, ink] = gen.pack.palette;
  return (
    <div
      className="relative aspect-video overflow-hidden rounded-[3px]"
      style={{ background: ink, color: bg, containerType: "inline-size" }}
    >
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(circle at 28% 60%, ${accent}cc, transparent 45%)` }}
      />
      <div
        className="absolute rounded-full"
        style={{ left: "10cqw", top: "18cqw", width: "30cqw", height: "30cqw", background: accent, opacity: 0.9 }}
      />
      <div className="absolute" style={{ left: "8cqw", top: "40cqw", width: "38cqw", height: "18cqw", background: ink }} />
      <div className="absolute" style={{ left: "18cqw", top: "24cqw", width: "4cqw", height: "22cqw", background: ink, borderRadius: "2cqw 2cqw 0 0" }} />
      <div
        className="absolute font-black uppercase leading-[0.9] tracking-[-0.03em]"
        style={{ right: "5cqw", top: "50%", transform: "translateY(-50%)", width: "46cqw", fontSize: "8.5cqw", textAlign: "right" }}
      >
        {text}
      </div>
      <div
        className="absolute rounded-[1cqw] font-mono"
        style={{ right: "2cqw", bottom: "2cqw", background: "rgba(0,0,0,.8)", color: "#fff", fontSize: "2.4cqw", padding: "0.4cqw 1cqw" }}
      >
        3:24
      </div>
    </div>
  );
}
