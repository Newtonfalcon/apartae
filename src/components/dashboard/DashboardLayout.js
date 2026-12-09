// src/components/dashboard/DashboardLayout.js
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import Logo from "@/components/layout/Logo";
import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";

export default function DashboardLayout({ config, children }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // no background scroll behind the drawer
    closeRef.current?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">Skip to content</a>

      <aside className="hidden border-r border-line lg:block">
        <div className="sticky top-0 flex h-screen flex-col px-5 py-6">
          <div className="px-3"><Logo /></div>
          <div className="mt-8 min-h-0 flex-1 overflow-y-auto"><Suspense fallback={null}><DashboardSidebar config={config} /></Suspense></div>
        </div>
      </aside>

      <div className="min-w-0">
        <Suspense fallback={<div className="h-[72px] border-b border-line" />}>
          <DashboardHeader config={config} onMenu={() => setOpen(true)} />
        </Suspense>
        <main id="content" className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-ink/40" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`${config.label} menu`}
              className="absolute inset-y-0 left-0 flex w-[84vw] max-w-sm flex-col bg-paper px-5 py-5 shadow-[0_12px_48px_-12px_rgba(36,36,36,0.35)]"
              initial={reduce ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <div className="mb-6 flex items-center justify-between px-3">
                <Logo />
                <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid size-11 place-items-center rounded-full hover:bg-sand"><X className="size-6" /></button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto"><Suspense fallback={null}><DashboardSidebar config={config} onNavigate={() => setOpen(false)} /></Suspense></div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
