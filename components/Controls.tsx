"use client";

import type { Intake, RiskComfort } from "@/lib/types";

/**
 * The inputs. Grouped into clear sections with consistent spacing so nothing
 * feels crowded: Money in/out, Debt, Safety, Accounts. Everything updates the
 * chart + guidance live.
 */
export function Controls({
  intake,
  onChange,
}: {
  intake: Intake;
  onChange: (patch: Partial<Intake>) => void;
}) {
  return (
    <div className="space-y-8 divide-y divide-line [&>*:not(:first-child)]:pt-8">
      {/* MONEY IN / OUT */}
      <Section title="Your money each month">
        <NumberRow
          label="Take-home income"
          value={intake.income}
          onChange={(income) => onChange({ income })}
          step={100}
          max={20000}
        />
        <NumberRow
          label="Living expenses"
          value={intake.expenses}
          onChange={(expenses) => onChange({ expenses })}
          step={100}
          max={20000}
          hint="Rent, food, bills, everything."
        />
      </Section>

      {/* DEBT */}
      <Section title="High-interest debt">
        <NumberRow
          label="Balance owed"
          value={intake.debtBalance}
          onChange={(debtBalance) => onChange({ debtBalance })}
          step={250}
          max={100000}
          hint="Credit cards, personal loans. Leave at 0 if none."
        />
        {intake.debtBalance > 0 && (
          <NumberRow
            label="Interest rate (APR)"
            value={intake.debtApr}
            onChange={(debtApr) => onChange({ debtApr })}
            step={1}
            min={0}
            max={35}
            suffix="%"
          />
        )}
      </Section>

      {/* SAFETY */}
      <Section title="Your safety net">
        <NumberRow
          label="Emergency fund saved"
          value={intake.emergencySaved}
          onChange={(emergencySaved) => onChange({ emergencySaved })}
          step={250}
          max={100000}
          hint={`Aim for 6 months of expenses: $${(intake.expenses * 6).toLocaleString()}.`}
        />
      </Section>

      {/* AGE + TIMELINE */}
      <Section title="You + your timeline">
        <SliderRow
          label="Your age"
          value={intake.age}
          display={`${intake.age}`}
          min={16}
          max={70}
          onChange={(age) => onChange({ age, retireAge: Math.max(intake.retireAge, age + 1) })}
        />
        <SliderRow
          label="Retire around"
          value={intake.retireAge}
          display={`age ${intake.retireAge}`}
          min={intake.age + 1}
          max={75}
          onChange={(retireAge) => onChange({ retireAge })}
        />
        <div>
          <div className="text-sm font-medium text-ink mb-2">Comfort with ups and downs</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["cautious", "Careful"],
                ["balanced", "Balanced"],
                ["growth", "Growth"],
              ] as [RiskComfort, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => onChange({ risk: key })}
                className={`py-2.5 rounded-xl border text-sm transition ${
                  intake.risk === key
                    ? "bg-teal text-paper border-teal"
                    : "bg-paper border-line text-ink-muted hover:border-line-strong"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* ACCOUNTS */}
      <Section title="Accounts you have">
        <Toggle
          label="401k match at work"
          on={intake.hasMatch}
          onChange={(v) => onChange({ hasMatch: v, usingMatch: v ? intake.usingMatch : false })}
        />
        {intake.hasMatch && (
          <Toggle
            label="Already getting the full match"
            on={intake.usingMatch}
            onChange={(v) => onChange({ usingMatch: v })}
            indent
          />
        )}
        <Toggle label="I have a Roth IRA" on={intake.hasRoth} onChange={(v) => onChange({ hasRoth: v })} />
        <Toggle
          label="High-deductible health plan (HSA-eligible)"
          on={intake.hsaEligible}
          onChange={(v) => onChange({ hsaEligible: v })}
        />
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mono text-[10px] uppercase tracking-[0.2em] text-teal mb-3">{title}</div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function NumberRow({
  label,
  value,
  onChange,
  step = 100,
  min = 0,
  max = 100000,
  suffix = "",
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  hint?: string;
}) {
  const isMoney = suffix !== "%";
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5 gap-3">
        <span className="text-sm font-medium text-ink">{label}</span>
        <div className="relative">
          {isMoney && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-dim text-sm">$</span>
          )}
          <input
            type="number"
            value={value || ""}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || 0)))}
            className={`w-32 bg-paper border border-line rounded-lg py-2 num text-ink text-right focus:outline-none focus:border-teal ${
              isMoney ? "pl-7 pr-3" : "px-3"
            }`}
          />
          {suffix === "%" && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-dim text-sm">%</span>
          )}
        </div>
      </div>
      {hint && <p className="text-[12px] text-ink-dim leading-snug">{hint}</p>}
    </div>
  );
}

function SliderRow({
  label,
  value,
  display,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="num font-semibold text-teal">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[hsl(var(--teal))]"
      />
    </div>
  );
}

function Toggle({
  label,
  on,
  onChange,
  indent,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
  indent?: boolean;
}) {
  return (
    <button onClick={() => onChange(!on)} className={`w-full flex items-center gap-3 text-left ${indent ? "pl-5" : ""}`}>
      <span className={`w-9 h-5 rounded-full shrink-0 transition relative ${on ? "bg-teal" : "bg-line-strong"}`}>
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-paper transition-all ${on ? "left-4" : "left-0.5"}`} />
      </span>
      <span className="text-sm text-ink-muted">{label}</span>
    </button>
  );
}
