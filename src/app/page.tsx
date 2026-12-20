"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Generation, Pack, SectionKey } from "@/lib/schema";
import { SAMPLE } from "@/lib/sample";
import { loadHistory, loadUserKey, newId, saveHistory, saveUserKey, upsertGeneration } from "@/lib/storage";
import { BriefPanel, EMPTY_BRIEF, type BriefDraft } from "@/components/BriefPanel";
import { Zine } from "@/components/Zine";
import { HistoryDrawer, SettingsDialog } from "@/components/Drawers";
import { Toaster, toast } from "@/components/ui";
import { Caret, Clock, Pencil, Plus, Spark } from "@/components/icons";

type ApiOk<T> = { data: T; demo: boolean; reason?: string; model: string; ms: number };

async function callApi<T>(body: unknown, userKey: string): Promise<ApiOk<T>> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json", ...(userKey ? { "x-user-api-key": userKey } : {}) },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({ error: "The server sent a bad response." }));
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json as ApiOk<T>;
}

export default function Home() {
  const [history, setHistory] = useState<Generation[]>([]);
  const [gen, setGen] = useState<Generation>(SAMPLE);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState<SectionKey | "all" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<BriefDraft>(EMPTY_BRIEF);
  const [userKey, setUserKeyState] = useState("");
  const [lastModel, setLastModel] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [issueMenu, setIssueMenu] = useState(false);
  const topicRef = useRef<HTMLTextAreaElement>(null);

  // Restore saved work after mount (localStorage is browser-only).
  useEffect(() => {
    // localStorage only exists in the browser, so this has to run after hydration.
    /* eslint-disable react-hooks/set-state-in-effect */
    const h = loadHistory();
    setHistory(h);
    setUserKeyState(loadUserKey());
    if (h[0]) {
      setGen(h[0]);
      setDraft({ ...EMPTY_BRIEF, ...h[0].brief });
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const persist = (g: Generation) => {
    if (g.id === "sample") return;
    setHistory((h) => {
      const next = upsertGeneration(h, g);
      saveHistory(next);
      return next;
    });
  };

  const update = (g: Generation) => {
    setGen(g);
    persist(g);
  };

  async function generate() {
    setError(null);
    setBusy("all");
    setIndex(0);
    try {
      const r = await callApi<Pack>({ brief: draft }, userKey);
      const g: Generation = {
        id: newId(),
        createdAt: Date.now(),
        brief: { ...draft },
        pack: r.data,
        demo: r.demo,
        credits: draft.artist ? [{ role: draft.kind === "song" ? "Music" : "Director", name: draft.artist }] : [],
        links: [],
        videoUrl: "",
      };
      setGen(g);
      persist(g);
      setLastModel(`${r.model} · ${(r.ms / 1000).toFixed(1)}s`);
      toast(r.demo ? "Demo issue printed (no AI key set)" : `Issue printed in ${(r.ms / 1000).toFixed(1)}s`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  }

  async function regen(section: SectionKey) {
    if (busy) return;
    setBusy(section);
    try {
      const r = await callApi<Partial<Pack>>({ brief: gen.brief, section, current: gen.pack }, userKey);
      update({ ...gen, pack: { ...gen.pack, ...r.data }, demo: gen.demo || r.demo });
      setLastModel(`${r.model} · ${(r.ms / 1000).toFixed(1)}s`);
      toast("Section rewritten");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not regenerate");
    } finally {
      setBusy(null);
    }
  }

  function openGen(g: Generation) {
    setGen(g);
    setDraft({ ...EMPTY_BRIEF, ...g.brief });
    setIndex(0);
    setHistoryOpen(false);
    setIssueMenu(false);
  }

  function newBrief() {
    setDraft(EMPTY_BRIEF);
    setError(null);
    topicRef.current?.focus();
    topicRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const issues = [...history.slice(0, 8), SAMPLE];

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      <Toaster />

      {/* Header, modelled on the reference: wordmark, subtitle, issue picker and square tool buttons */}
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-8">
        <div>
          <div className="flex items-baseline gap-2.5">
            <motion.span initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} className="self-center text-accent">
              <Spark size={18} />
            </motion.span>
            <h1 className="text-[1.35rem] font-semibold tracking-[-0.03em]">Idea Machine</h1>
            <span className="text-[0.95rem] text-[#cfcdc7]">Studio launch packs</span>
          </div>
          <p className="mt-1 text-[0.85rem] text-muted">
            Type a song or film idea. Get titles, a description, hashtags, thumbnail prompts and a release page, bound as one issue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button className="btn justify-between sm:min-w-[150px]" onClick={() => setIssueMenu((v) => !v)}>
              <span className="max-w-[96px] truncate sm:max-w-[150px]">{gen.id === "sample" ? "Sample issue" : gen.pack.workingTitle}</span>
              <Caret />
            </button>
            <AnimatePresence>
              {issueMenu && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIssueMenu(false)} />
                  <motion.ul
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-full z-40 mt-1.5 w-64 overflow-hidden rounded-[5px] border border-line bg-panel py-1 shadow-2xl"
                  >
                    {issues.map((g) => (
                      <li key={g.id}>
                        <button
                          onClick={() => openGen(g)}
                          className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] hover:bg-panel-2 ${g.id === gen.id ? "text-accent" : ""}`}
                        >
                          <span className="h-3 w-3 shrink-0" style={{ background: g.pack.palette[1] }} />
                          <span className="truncate">{g.id === "sample" ? "Sample issue · Neon Monsoon" : g.pack.workingTitle}</span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                </>
              )}
            </AnimatePresence>
          </div>
          <button className="btn btn-square btn-accent" onClick={newBrief} title="Write a new brief" aria-label="Write a new brief">
            <Pencil />
          </button>
          <button
            className="btn btn-square"
            onClick={() => {
              setGen(SAMPLE);
              newBrief();
              setIndex(0);
            }}
            title="New issue"
            aria-label="New issue"
          >
            <Plus />
          </button>
          <button className="btn btn-square relative" onClick={() => setHistoryOpen(true)} title="History" aria-label="History">
            <Clock />
            {history.length > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 font-mono text-[9px] text-white">
                {history.length}
              </span>
            )}
          </button>
          <button className="btn btn-square" onClick={() => setSettingsOpen(true)} title="Settings" aria-label="Settings">
            <Spark />
          </button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-4 px-5 pt-5 sm:px-8 lg:flex-row">
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 26 }}
          className="dark-scroll shrink-0 overflow-y-auto rounded-[6px] border border-line bg-panel p-5 lg:mb-5 lg:w-[360px]"
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">The brief</span>
            {gen.demo && gen.id !== "sample" && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] text-accent">demo mode</span>}
          </div>
          <BriefPanel ref={topicRef} draft={draft} setDraft={setDraft} onSubmit={generate} loading={busy === "all"} error={error} />
        </motion.section>

        <section className="relative h-[88vh] shrink-0 lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink">
          <Zine gen={gen} index={index} setIndex={setIndex} busy={busy} regen={regen} update={update} />
        </section>
      </main>

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        items={history}
        currentId={gen.id}
        onPick={openGen}
        onDelete={(id) =>
          setHistory((h) => {
            const next = h.filter((g) => g.id !== id);
            saveHistory(next);
            return next;
          })
        }
        onClear={() => {
          setHistory([]);
          saveHistory([]);
          toast("History cleared");
        }}
      />
      <SettingsDialog
        key={String(settingsOpen)}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        userKey={userKey}
        setUserKey={(k) => {
          setUserKeyState(k);
          saveUserKey(k);
          toast(k ? "Key saved in this browser" : "Key removed");
        }}
        lastModel={lastModel}
      />
    </div>
  );
}
