"use client";

import { motion } from "framer-motion";
import type { GuidanceStep } from "@/lib/types";

/**
 * The differentiator: priority-ordered, situation-specific next moves. Updates
 * live as the user toggles their situation. "do-now" steps are highlighted;
 * "done" steps reassure; "later" steps inform.
 */
export function GuidancePanel({ steps }: { steps: GuidanceStep[] }) {
  return (
    <div className="space-y-3.5">
      {steps.map((s, i) => (
        <motion.div
          key={s.rank}
          layout
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.03 }}
          className="rounded-2xl border p-5"
          style={{
            borderColor: s.state === "do-now" ? "hsl(var(--gold) / 0.45)" : "hsl(var(--line))",
            background:
              s.state === "do-now"
                ? "linear-gradient(180deg, hsl(42 88% 52% / 0.08), hsl(42 88% 52% / 0.03))"
                : s.state === "done"
                  ? "hsl(190 55% 30% / 0.03)"
                  : "hsl(var(--paper) / 0.5)",
            opacity: s.state === "later" ? 0.72 : 1,
          }}
        >
          <div className="flex items-start gap-3.5">
            <StateIcon state={s.state} />
            <div className="min-w-0">
              <div className="font-semibold text-ink leading-snug">{s.title}</div>
              <p className="text-sm text-ink-muted leading-relaxed mt-1.5">{s.why}</p>
              {s.figure && <div className="figure-chip mt-3">{s.figure}</div>}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function StateIcon({ state }: { state: GuidanceStep["state"] }) {
  if (state === "done") {
    return (
      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-teal text-paper text-xs shrink-0 mt-0.5">
        ✓
      </span>
    );
  }
  if (state === "do-now") {
    return (
      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gold text-navy text-xs shrink-0 mt-0.5 font-bold">
        →
      </span>
    );
  }
  return (
    <span className="flex items-center justify-center w-6 h-6 rounded-full border border-line-strong text-ink-dim text-xs shrink-0 mt-0.5">
      ·
    </span>
  );
}
