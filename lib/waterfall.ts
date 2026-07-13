// Compass — the money waterfall
//
// The thing no calculator does: take real income and expenses, then route the
// leftover in the order a fee-only advisor would, and tell the user the
// comfortable amount they can actually invest each month.
//
// Order of the leftover cash:
//   1. High-interest debt   (guaranteed return = the APR; anything over ~6% wins)
//   2. Emergency fund        (build toward 6 months of expenses)
//   3. HSA set-aside         (if HDHP-eligible; triple tax-advantaged)
//   4. Invest the rest
//
// Percentages below are deliberate, defensible defaults, not the only "right"
// answer. They keep the plan livable (never routes 100% to one thing).

import type { DebtPlan, Intake, Waterfall } from "./types";

const MARKET_HURDLE = 0.06; // debt above ~6% beats expected long-run returns

export function buildWaterfall(intake: Intake): Waterfall {
  const freeCash = Math.max(0, intake.income - intake.expenses);
  const overspending = intake.expenses >= intake.income;

  const emergencyTarget = Math.round(intake.expenses * 6);
  const emergencyGap = Math.max(0, emergencyTarget - intake.emergencySaved);

  // A small starter cushion ($1,000) comes before aggressive debt payoff.
  const hasStarterCushion = intake.emergencySaved >= 1000;

  let remaining = freeCash;

  // 1 — High-interest debt. If they lack even a $1k starter cushion, split so
  // they build that tiny buffer while still attacking debt.
  let toDebt = 0;
  const hasBadDebt = intake.debtBalance > 0 && intake.debtApr >= MARKET_HURDLE * 100;
  if (hasBadDebt) {
    // Put the majority of free cash at debt, but never the entire amount.
    const share = hasStarterCushion ? 0.7 : 0.55;
    toDebt = Math.min(remaining * share, intake.debtBalance);
    remaining -= toDebt;
  }

  // 2 — Emergency fund toward 6 months of expenses.
  let toEmergency = 0;
  if (emergencyGap > 0) {
    // Use a chunk of what's left; fill faster if there's no bad debt competing.
    const share = hasBadDebt ? 0.5 : 0.6;
    toEmergency = Math.min(remaining * share, emergencyGap);
    remaining -= toEmergency;
  }

  // 3 — HSA set-aside (only if eligible). Illustrative: aim to bank ~1 month of
  // expenses per year for medical, capped at the annual HSA limit / 12.
  let hsaSuggestedMonthly = 0;
  if (intake.hsaEligible) {
    const annualHsaCap = 4300; // 2026 individual HSA contribution limit (approx)
    const targetMonthly = Math.min(annualHsaCap / 12, intake.expenses * 0.08);
    hsaSuggestedMonthly = Math.min(remaining * 0.4, targetMonthly);
    remaining -= hsaSuggestedMonthly;
  }

  // 4 — Invest whatever is comfortably left RIGHT NOW (during debt/fund phase).
  const toInvest = Math.max(0, Math.round(remaining));

  // Steady-state: once debt is cleared and the emergency fund is full, ALL of
  // that money flows to investing (minus any ongoing HSA set-aside). This is
  // what the long-term chart projects, so a small quickly-cleared debt does not
  // absurdly shrink a 40-year outcome.
  const steadyStateInvest = Math.max(0, Math.round(freeCash - hsaSuggestedMonthly));

  // Estimate how long the temporary phase lasts, modeling REALISTIC sequencing:
  // you attack the debt first with the full free cash (minus a bit of ongoing
  // saving), it clears fast, THEN the whole free cash pours into the emergency
  // fund until it is full. This avoids the misleading "slow trickle" estimate
  // where the fund looks like it takes years while debt is being paid.
  let monthsToSteadyState = 0;
  if (hasBadDebt && intake.debtBalance > 0) {
    // While paying debt we keep a small cushion contribution, so ~90% of free
    // cash hits the debt. Clears in months = balance / (that amount).
    const debtMonthly = Math.max(1, freeCash * 0.9);
    monthsToSteadyState += Math.ceil(intake.debtBalance / debtMonthly);
  }
  if (emergencyGap > 0) {
    // After debt, the entire free cash (minus HSA) fills the fund.
    const fundMonthly = Math.max(1, freeCash - hsaSuggestedMonthly);
    monthsToSteadyState += Math.ceil(emergencyGap / fundMonthly);
  }

  return {
    freeCash: Math.round(freeCash),
    toDebt: Math.round(toDebt),
    toEmergency: Math.round(toEmergency),
    toInvest,
    steadyStateInvest,
    monthsToSteadyState,
    emergencyTarget,
    emergencyGap: Math.round(emergencyGap),
    hsaSuggestedMonthly: Math.round(hsaSuggestedMonthly),
    overspending,
  };
}

export function buildDebtPlan(intake: Intake, monthlyPayment: number): DebtPlan | null {
  if (intake.debtBalance <= 0) return null;
  const apr = intake.debtApr;
  const monthlyRate = apr / 100 / 12;
  const pay = Math.max(monthlyPayment, 1);

  // Amortize until paid off (cap at 600 months to avoid infinite loops on
  // payments smaller than the monthly interest).
  let bal = intake.debtBalance;
  let months = 0;
  let interest = 0;
  while (bal > 0 && months < 600) {
    const i = bal * monthlyRate;
    interest += i;
    bal = bal + i - pay;
    months++;
  }
  const cleared = bal <= 0;

  return {
    balance: intake.debtBalance,
    apr,
    months: cleared ? months : Infinity,
    totalInterest: cleared ? Math.round(interest) : Infinity,
    beatsMarket: apr >= MARKET_HURDLE * 100,
  };
}
