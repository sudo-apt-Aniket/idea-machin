"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Generation } from "@/lib/schema";
import { Close, Trash } from "./icons";

function Overlay({ open, onClose, children, side = "right" }: { open: boolean; onClose: () => void; children: React.ReactNode; side?: "right" | "center" }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {side === "right" ? (
            <motion.aside
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col border-l border-line bg-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
            >
              {children}
            </motion.aside>
          ) : (
            <motion.div
              className="fixed left-1/2 top-1/2 z-50 w-[min(440px,92vw)] rounded-[6px] border border-line bg-panel"
              initial={{ opacity: 0, scale: 0.94, x: "-50%", y: "-46%" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.96, x: "-50%", y: "-48%" }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            >
              {children}
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}

export function HistoryDrawer({
  open,
  onClose,
  items,
  currentId,
  onPick,
  onDelete,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  items: Generation[];
  currentId: string;
  onPick: (g: Generation) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <Overlay open={open} onClose={onClose}>
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <div className="text-[15px] font-semibold">History</div>
          <div className="text-[12px] text-muted">Saved in this browser · {items.length} issues</div>
        </div>
        <button className="btn btn-square" onClick={onClose} aria-label="Close history">
          <Close />
        </button>
      </div>
      <div className="dark-scroll flex-1 overflow-y-auto p-3">
        {items.length === 0 && (
          <div className="mt-16 px-6 text-center text-[13px] text-muted">
            Nothing here yet. Every pack you generate is saved here automatically, so a draft is never lost.
          </div>
        )}
        <motion.ul initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04 } } }} className="space-y-1.5">
          {items.map((g) => (
            <motion.li
              key={g.id}
              variants={{ h: { opacity: 0, x: 20 }, s: { opacity: 1, x: 0 } }}
              layout
              className={`group relative flex cursor-pointer gap-3 rounded-[5px] border p-2.5 transition-colors ${
                g.id === currentId ? "border-accent bg-accent/10" : "border-transparent bg-panel-2 hover:border-line"
              }`}
              onClick={() => onPick(g)}
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[3px] text-[20px] font-bold" style={{ background: g.pack.palette[0], color: g.pack.palette[1] }}>
                {g.pack.workingTitle.slice(0, 1)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13.5px] font-medium">{g.pack.workingTitle}</div>
                <div className="truncate text-[11.5px] text-muted">{g.brief.topic}</div>
                <div className="mt-0.5 flex gap-2 text-[10.5px] text-muted">
                  <span className="uppercase tracking-wider">{g.brief.kind}</span>
                  <span>{new Date(g.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}</span>
                  {g.demo && <span className="text-accent">demo</span>}
                </div>
              </div>
              <button
                className="self-start p-1 text-muted opacity-0 transition-opacity hover:text-accent group-hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(g.id);
                }}
                aria-label="Delete"
              >
                <Trash size={14} />
              </button>
            </motion.li>
          ))}
        </motion.ul>
      </div>
      {items.length > 0 && (
        <div className="border-t border-line p-3">
          <button
            className={`btn w-full ${confirm ? "btn-accent" : ""}`}
            onClick={() => {
              if (confirm) {
                onClear();
                setConfirm(false);
              } else {
                setConfirm(true);
                setTimeout(() => setConfirm(false), 3000);
              }
            }}
          >
            <Trash size={14} /> {confirm ? "Click again to clear all history" : "Clear history"}
          </button>
        </div>
      )}
    </Overlay>
  );
}

export function SettingsDialog({
  open,
  onClose,
  userKey,
  setUserKey,
  lastModel,
}: {
  open: boolean;
  onClose: () => void;
  userKey: string;
  setUserKey: (k: string) => void;
  lastModel: string | null;
}) {
  const [val, setVal] = useState(userKey);
  return (
    <Overlay open={open} onClose={onClose} side="center">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div className="text-[15px] font-semibold">Settings</div>
        <button className="btn btn-square" onClick={onClose} aria-label="Close settings">
          <Close />
        </button>
      </div>
      <div className="space-y-4 p-5 text-[13px]">
        <div>
          <label className="mb-1.5 block text-[12px] text-muted">Your Gemini API key (optional)</label>
          <input className="field font-mono" type="password" placeholder="Google AI Studio key" value={val} onChange={(e) => setVal(e.target.value)} autoComplete="off" />
          <p className="mt-1.5 text-[11.5px] leading-snug text-muted">
            The studio server already has a key. Add yours only to skip the shared rate limit. It stays in this browser and is sent only to this app&apos;s own server for your requests.
          </p>
        </div>
        <div className="rounded-[4px] bg-panel-2 px-3 py-2 text-[12px] text-muted">
          Last run: <span className="font-mono text-white">{lastModel ?? "—"}</span>
        </div>
        <div className="flex justify-end gap-2">
          {userKey && (
            <button
              className="btn"
              onClick={() => {
                setVal("");
                setUserKey("");
              }}
            >
              Remove key
            </button>
          )}
          <button
            className="btn btn-accent"
            onClick={() => {
              setUserKey(val.trim());
              onClose();
            }}
          >
            Save
          </button>
        </div>
      </div>
    </Overlay>
  );
}
