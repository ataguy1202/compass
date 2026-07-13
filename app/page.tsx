"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Brand } from "@/components/Brand";
import { Controls } from "@/components/Controls";
import { WaterfallBar } from "@/components/WaterfallBar";
import { GrowthChart } from "@/components/GrowthChart";
import { GuidancePanel } from "@/components/GuidancePanel";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { MetalButton } from "@/components/ui/metal-button";
import { buildPlan, DEFAULT_INTAKE } from "@/lib/plan";
import type { Intake } from "@/lib/types";
import { fmtMoney } from "@/lib/utils";

export default function Home() {
  const [intake, setIntake] = useState<Intake>(DEFAULT_INTAKE);
  const plan = useMemo(() => buildPlan(intake), [intake]);
  const patch = (p: Partial<Intake>) => setIntake((prev) => ({ ...prev, ...p }));

  const { waterfall: wf, projection } = plan;
  // The chart is meaningful as long as there is money to invest eventually.
  const canInvest = wf.steadyStateInvest > 0;
  const inTempPhase = wf.monthsToSteadyState > 0 && wf.steadyStateInvest > wf.toInvest;
  const growthShare = projection.finalBalance
    ? Math.round((projection.totalGrowth / projection.finalBalance) * 100)
    : 0;

  const scrollToTool = () => {
    document.getElementById("tool")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="px-5 sm:px-8 pt-8 pb-28 max-w-6xl mx-auto">
      <nav className="flex items-center justify-between mb-16 no-print">
        <Brand />
        <a
          href="https://github.com/ataguy1202/compass"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-ink-muted hover:text-ink transition"
        >
          source ↗
        </a>
      </nav>

      {/* Hero — sits over the lamp glow */}
      <header className="max-w-3xl mx-auto text-center mb-20">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="display text-5xl md:text-7xl leading-[1.02] tracking-tight mb-6"
        >
          Investing, without
          <br />
          the <span className="gold-text">jargon</span>.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="text-lg md:text-xl text-ink-muted leading-relaxed max-w-2xl mx-auto mb-9"
        >
          Most calculators ask what you already invest. Compass starts with your real income and
          expenses, works out what you can comfortably invest, and tells you exactly what to do with
          it. In plain English.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <MetalButton variant="gold" onClick={scrollToTool}>
            Build my plan
          </MetalButton>
        </motion.div>
      </header>

      {/* Tool */}
      <div id="tool" className="grid grid-cols-1 lg:grid-cols-[minmax(0,400px)_1fr] gap-8 items-start scroll-mt-8">
        {/* Left: inputs (glass panel) */}
        <div className="card-premium p-7 lg:sticky lg:top-6">
          <Controls intake={intake} onChange={patch} />
        </div>

        {/* Right: results with generous rhythm */}
        <div className="space-y-8">
          {/* Step 1 — waterfall */}
          <section className="card-premium lift p-7">
            <StepLabel n={1} label="Where your money should go" />
            <div className="mt-5">
              <WaterfallBar wf={wf} />
            </div>
            {canInvest && (
              <div className="text-sm text-ink-muted mt-5 leading-relaxed space-y-2">
                {inTempPhase ? (
                  <>
                    <p>
                      Right now, most of your money should knock out debt and top up your safety net,
                      so you would start with about{" "}
                      <span className="font-semibold text-ink num">${wf.toInvest.toLocaleString()}/month</span>{" "}
                      invested.
                    </p>
                    <p>
                      That phase is temporary. In roughly{" "}
                      <span className="font-semibold text-ink">{wf.monthsToSteadyState} months</span>, once the
                      debt is gone and the fund is full, that whole amount frees up and you can invest{" "}
                      <span className="font-semibold text-ink num">${wf.steadyStateInvest.toLocaleString()}/month</span>.
                      The chart below shows that long-term rate, since a few months of payoff barely
                      moves a 40-year result.
                    </p>
                  </>
                ) : (
                  <p>
                    You can comfortably invest{" "}
                    <span className="font-semibold text-ink num">${wf.steadyStateInvest.toLocaleString()}/month</span>.
                    That is the number driving the chart below.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Step 2 — chart */}
          {canInvest && (
            <section className="card-hero p-7 md:p-8">
              <StepLabel n={2} label="Watch it grow" />
              <div className="text-sm text-ink-muted mt-5 mb-1">By age {intake.retireAge}, you could have</div>
              <AnimatedNumber value={projection.finalBalance} className="block display text-5xl md:text-6xl gold-text num mb-2" />
              <div className="text-sm text-ink-muted mb-7 leading-relaxed">
                and <span className="font-semibold text-ink">{fmtMoney(projection.totalGrowth)}</span> of that
                ({growthShare}%) is growth you never worked for.
              </div>
              <GrowthChart projection={projection} />

              <div className="mt-7 rounded-2xl border border-gold/30 bg-gold/[0.06] p-5">
                <div className="font-semibold text-ink mb-1 text-sm">The cost of waiting 5 years</div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Start at {intake.age + 5} instead of {intake.age} and the same amount grows to only{" "}
                  <span className="font-semibold text-ink">{fmtMoney(plan.costOfWaiting.delayedBalance)}</span>.
                  Waiting costs you{" "}
                  <span className="font-semibold text-danger">{fmtMoney(plan.costOfWaiting.lost)}</span>. Time
                  matters more than amount.
                </p>
              </div>
            </section>
          )}

          {/* Step 3 — guidance */}
          <section className="card-premium lift p-7">
            <StepLabel n={3} label="Your moves, in order" />
            <p className="text-sm text-ink-muted mt-4 mb-6 leading-relaxed">
              This is the part calculators skip. Work through these top to bottom.
            </p>
            <GuidancePanel steps={plan.guidance} />
          </section>

          <div className="flex items-center pt-2 no-print">
            <MetalButton
              type="button"
              variant="gold"
              onClick={() => {
                setIntake(DEFAULT_INTAKE);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Start over
            </MetalButton>
          </div>

          <p className="text-[12px] text-ink-dim leading-relaxed max-w-xl">
            Compass is educational and uses simple illustrative math (a steady assumed return; real
            markets bounce around). It is not personalized financial advice. But the order of these
            moves is what nearly every fee-only advisor recommends.
          </p>
        </div>
      </div>

      {/* Why */}
      <div className="max-w-3xl mx-auto mt-28 pt-14 border-t border-line text-center">
        <div className="mono text-[10px] uppercase tracking-[0.26em] text-ink-dim mb-3">
          why this exists
        </div>
        <h3 className="display text-2xl md:text-4xl tracking-tight leading-[1.15]">
          Half of Americans own no stock at all. Not because they can't, but because no one ever
          explained it without the jargon.
        </h3>
      </div>
    </div>
  );
}

function StepLabel({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex items-center justify-center w-7 h-7 rounded-full bg-teal/10 border border-teal/25 text-teal text-xs font-semibold num">
        {n}
      </span>
      <span className="mono text-[10px] uppercase tracking-[0.22em] text-teal">{label}</span>
    </div>
  );
}
