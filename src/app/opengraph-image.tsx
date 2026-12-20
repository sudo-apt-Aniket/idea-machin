import { ImageResponse } from "next/og";

// Link-preview card shown by LinkedIn, X, WhatsApp, Slack, etc.
export const alt = "Idea Machine — turn a song or film idea into a full YouTube launch pack";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#0e0e0c";
const PAPER = "#e9e6e0";
const ACCENT = "#e4572e";
const PAPER_INK = "#1a1a18";

export default function Image() {
  const items = ["8 titles, ranked by click appeal", "Description, hashtags & tags", "Thumbnail text + image prompt", "Shareable release page"];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: INK, position: "relative" }}>
        {/* Left: a paper "issue" page, like the app's cover */}
        <div
          style={{
            position: "absolute",
            left: 70,
            top: 55,
            width: 380,
            height: 520,
            background: PAPER,
            display: "flex",
            borderRadius: 4,
            boxShadow: "0 30px 60px rgba(0,0,0,0.6)",
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 22, top: 18, fontSize: 15, fontWeight: 700, color: PAPER_INK }}>1/8</div>
          <div style={{ position: "absolute", right: 22, top: 14, fontSize: 30, color: PAPER_INK, letterSpacing: -1 }}>Issue 01</div>
          {/* vertical title */}
          <div
            style={{
              position: "absolute",
              left: -196,
              top: 262,
              width: 480,
              height: 84,
              fontSize: 76,
              fontWeight: 700,
              color: ACCENT,
              letterSpacing: -3,
              whiteSpace: "nowrap",
              transform: "rotate(-90deg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Idea Machine
          </div>
          <div style={{ position: "absolute", left: 150, right: 22, top: 58, fontSize: 28, lineHeight: 1.05, color: PAPER_INK, letterSpacing: -1, display: "flex" }}>
            Your launch pack, bound as one issue.
          </div>
          {/* composition: block, sun, phone card */}
          <div style={{ position: "absolute", right: 0, top: 250, width: 150, height: 190, background: "rgba(0,0,0,0.12)" }} />
          <div style={{ position: "absolute", right: 110, top: 225, width: 26, height: 70, background: "#8fb5a6" }} />
          <div style={{ position: "absolute", right: 12, top: 270, width: 130, height: 130, borderRadius: 999, background: ACCENT }} />
          <div
            style={{
              position: "absolute",
              right: 36,
              top: 250,
              width: 128,
              height: 190,
              background: "#121211",
              border: "3px solid #000",
              borderRadius: 14,
              display: "flex",
              flexDirection: "column",
              padding: 8,
            }}
          >
            <div style={{ fontSize: 8, color: "rgba(255,255,255,0.7)", fontWeight: 700 }}>▶ YOUTUBE · NEW</div>
            <div style={{ marginTop: 6, height: 62, borderRadius: 3, background: ACCENT, display: "flex", alignItems: "center", justifyContent: "flex-end", padding: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 900, color: "#fff" }}>PRESS PLAY</div>
            </div>
            <div style={{ marginTop: 6, fontSize: 10, fontWeight: 700, color: "#fff", lineHeight: 1.15 }}>We Shared an Umbrella. Then the Song Started.</div>
            <div style={{ marginTop: "auto", height: 3, background: "rgba(255,255,255,0.15)", display: "flex" }}>
              <div style={{ width: "90%", background: ACCENT }} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 150, top: 168, width: 120, borderTop: `1.5px solid ${PAPER_INK}`, paddingTop: 6, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 15, color: PAPER_INK }}>The titles</div>
            <div style={{ fontSize: 13, color: ACCENT, fontWeight: 600 }}>Page 3 →</div>
          </div>
        </div>

        {/* Right: the pitch */}
        <div style={{ position: "absolute", left: 520, right: 70, top: 70, bottom: 60, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={ACCENT} strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
            </svg>
            <div style={{ fontSize: 30, fontWeight: 700, color: "#ecebe7", letterSpacing: -1 }}>Idea Machine</div>
            <div style={{ fontSize: 22, color: "#8d8b85" }}>Studio launch packs</div>
          </div>
          <div style={{ marginTop: 34, fontSize: 56, lineHeight: 1.02, color: "#ecebe7", letterSpacing: -2.5, display: "flex" }}>
            One song or film idea in. A full launch pack out.
          </div>
          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 12 }}>
            {items.map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#cfcdc7" }}>
                <div style={{ width: 12, height: 12, background: ACCENT }} />
                {t}
              </div>
            ))}
          </div>
          <div style={{ marginTop: "auto", display: "flex", gap: 12 }}>
            {[1, 0, 0, 0, 0, 0, 0, 0].map((on, i) => (
              <div key={i} style={{ width: 12, height: 12, background: on ? ACCENT : "#3a3a36" }} />
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
