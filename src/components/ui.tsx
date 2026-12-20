"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { copyText } from "@/lib/format";
import { Check, Copy } from "./icons";

/* ---------- Toasts via a window event, so any component can fire one ---------- */

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent("im-toast", { detail: message }));
}

export function Toaster() {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const id = Date.now() + Math.random();
      setItems((xs) => [...xs.slice(-2), { id, msg: (e as CustomEvent<string>).detail }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 2200);
    };
    window.addEventListener("im-toast", on);
    return () => window.removeEventListener("im-toast", on);
  }, []);
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 flex-col items-center gap-2">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            className="flex items-center gap-2 rounded-[4px] bg-accent px-3.5 py-2 text-sm font-medium text-white shadow-xl"
          >
            <Check size={14} /> {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Copy button used on every section ---------- */

export function CopyButton({
  text,
  label = "Copy",
  toastMsg = "Copied",
  className = "pbtn",
  iconOnly = false,
}: {
  text: string;
  label?: string;
  toastMsg?: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className}
      title={label}
      aria-label={label}
      onClick={async (e) => {
        e.stopPropagation();
        if (await copyText(text)) {
          setDone(true);
          toast(toastMsg);
          setTimeout(() => setDone(false), 1400);
        }
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={done ? "y" : "n"}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="inline-flex"
        >
          {done ? <Check size={13} /> : <Copy size={13} />}
        </motion.span>
      </AnimatePresence>
      {!iconOnly && <span>{done ? "Copied" : label}</span>}
    </button>
  );
}
