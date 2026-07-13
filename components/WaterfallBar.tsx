"use client";

import { motion } from "framer-motion";
import type { Waterfall } from "@/lib/types";
import { fmtMoneyFull } from "@/lib/utils";

/**
 * Shows how the user's free cash (income minus expenses) is routed each month:
 * debt, emergency fund, HSA, and what is left to invest. The centerpiece of the
 * "how much can I actually invest" answer no other calculator gives.
 */
export function WaterfallBar({ wf }: { wf: Waterfall }) {
  if (wf.overspending || wf.freeCash <= 0) {
    return (
      <div className="rounded-xl border border-danger/40 bg-danger/5 p-4">
        <div className="font-semibold text-ink mb-1">No room to invest yet</div>
        <p className="text-sm text-ink-muted leading-relaxed">
          Your expenses are using your whole paycheck. The first win is opening up even a small gap
          between what comes in and what goes out. Everything else flows from that.
        </p>
      </div>
    );
  }

  const segments = [
    { label: "Debt payoff", value: wf.toDebt, color: "hsl(var(--danger))" },
    { label: "Emergency fund", value: wf.toEmergency, color: "hsl(var(--teal))" },
    { label: "HSA", value: wf.hsaSuggestedMonthly, color: "hsl(var(--navy))" },
    { label: "Invest", value: wf.toInvest, color: "hsl(var(--gold))" },
  ].filter((s) => s.value > 0);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-sm font-medium text-ink">
          Your {fmtMoneyFull(wf.freeCash)}/month, put to work
        </span>
      </div>
      <div className="flex w-full h-4 rounded-full overflow-hidden bg-paper border border-line">
        {segments.map((s, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{ width: `${(s.value / wf.freeCash) * 100}%` }}
            transition={{ duration: 0.4 }}
            style={{ background: s.color }}
            title={`${s.label}: ${fmtMoneyFull(s.value)}`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-3">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-1.5 text-sm">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: s.color }} />
            <span className="text-ink-muted">{s.label}</span>
            <span className="num font-semibold text-ink">{fmtMoneyFull(s.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
