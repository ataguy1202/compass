// Compass — the guidance engine (v2)
//
// Priority-ordered, situation-specific next moves with REAL dollar amounts
// pulled from the waterfall. Every step is actionable. No em dashes anywhere.

import type { DebtPlan, GuidanceStep, Intake, Waterfall } from "./types";

function money(n: number): string {
  return `$${Math.round(n).toLocaleString()}`;
}

export function buildGuidance(
  intake: Intake,
  wf: Waterfall,
  debt: DebtPlan | null,
): GuidanceStep[] {
  const steps: GuidanceStep[] = [];

  // 0 — Overspending guardrail (only if it applies).
  if (wf.overspending) {
    steps.push({
      rank: 0,
      title: "Your expenses are eating your whole paycheck",
      why: "Right now there is nothing left over to invest, and that is okay to see clearly. Before anything else, find room in the budget. Even a small gap between what comes in and what goes out is the seed of everything below.",
      state: "do-now",
    });
  }

  // 1 — Starter cushion, then high-interest debt.
  const hasStarter = intake.emergencySaved >= 1000;
  if (!hasStarter) {
    steps.push({
      rank: 1,
      title: "Build a $1,000 starter cushion first",
      why: "Before attacking debt hard, park $1,000 somewhere safe. It means the next flat tire goes on cash, not back onto the credit card, so you stop the bleeding for good.",
      state: "do-now",
      figure: wf.toEmergency > 0 ? `Suggested: ${money(wf.toEmergency)}/mo until you hit $1,000.` : undefined,
    });
  }

  if (debt && debt.beatsMarket) {
    const payoff =
      debt.months !== Infinity
        ? `At ${money(wf.toDebt)}/mo you are debt free in about ${debt.months} months, having paid ${money(
            debt.totalInterest,
          )} in interest.`
        : `Your suggested payment barely covers the interest. Put more toward it, even ${money(
            wf.toDebt + 100,
          )}/mo, to actually make progress.`;
    steps.push({
      rank: 2,
      title: `Clear the ${debt.apr}% debt before investing more`,
      why: `Paying off a balance charging ${debt.apr}% is a guaranteed ${debt.apr}% return. No investment reliably beats that. Knock it out before putting real money into the market beyond your free employer match. ${payoff}`,
      state: "do-now",
      figure: `Suggested: ${money(wf.toDebt)}/mo toward the ${money(debt.balance)} balance.`,
    });
  } else if (intake.debtBalance > 0) {
    steps.push({
      rank: 2,
      title: "Your debt is low-rate, so invest alongside it",
      why: "Because your debt is under about 6%, you do not have to rush it. Keep making steady payments and invest at the same time. Low-rate debt is not an emergency.",
      state: "done",
    });
  } else {
    steps.push({
      rank: 2,
      title: "No high-interest debt dragging you down",
      why: "You are not handing money to a credit card company every month, so every dollar you invest actually works for you. Big head start.",
      state: "done",
    });
  }

  // 3 — Six-month emergency fund.
  if (wf.emergencyGap > 0) {
    steps.push({
      rank: 3,
      title: `Build toward a ${money(wf.emergencyTarget)} emergency fund`,
      why: `Aim for six months of your expenses, about ${money(
        wf.emergencyTarget,
      )}, in a high-yield savings account. You have ${money(
        intake.emergencySaved,
      )} so far, so you need ${money(
        wf.emergencyGap,
      )} more. This is the layer that keeps a job loss or medical bill from wiping out your investments.`,
      state: "do-now",
      figure: wf.toEmergency > 0 ? `Suggested: ${money(wf.toEmergency)}/mo until it is full.` : undefined,
    });
  } else {
    steps.push({
      rank: 3,
      title: "Your 6-month emergency fund is set",
      why: `You have about six months of expenses saved, roughly ${money(
        wf.emergencyTarget,
      )}. That cushion is exactly what lets you invest and stay invested through a rough patch without panic-selling.`,
      state: "done",
    });
  }

  // 4 — 401k match.
  if (intake.hasMatch) {
    steps.push({
      rank: 4,
      title: intake.usingMatch ? "You are capturing your 401k match" : "Grab your 401k match, it is free money",
      why: intake.usingMatch
        ? "You already take the full employer match. That is the highest-return move in investing, and you are not leaving it on the table."
        : `A 401k is a retirement account through your job. When your employer matches, they add free money for every dollar you contribute, often up to ${intake.matchPct}% of your pay. Not taking it is turning down a raise. Do this even while paying off debt.`,
      state: intake.usingMatch ? "done" : "do-now",
    });
  }

  // 5 — HSA (only if eligible).
  if (intake.hsaEligible && wf.hsaSuggestedMonthly > 0) {
    steps.push({
      rank: 5,
      title: `Set aside about ${money(wf.hsaSuggestedMonthly)}/mo in an HSA`,
      why: "Because you have a high-deductible health plan, you can use a Health Savings Account. It is the only account that is triple tax-free: the money goes in tax-free, grows tax-free, and comes out tax-free for medical costs. Build a buffer for the deductible, then let the rest grow.",
      state: "do-now",
      figure: "You can add up to $4,300/year (individual, 2026).",
    });
  }

  // 6 — Roth IRA.
  steps.push({
    rank: 6,
    title: intake.hasRoth ? "Keep funding your Roth IRA" : "Open a Roth IRA, this is the big one",
    why: intake.hasRoth
      ? "You already have the best account most people can open. Keep feeding it. Every dollar of growth inside it is yours tax-free, forever."
      : rothWhy(intake.age),
    state: intake.hasRoth ? "done" : wf.toInvest > 0 ? "do-now" : "later",
    figure: intake.age < 50 ? "You can add up to $7,000 a year." : "You can add up to $8,000 a year (50+).",
  });

  // 7 — What to buy.
  steps.push({
    rank: 7,
    title: "You do not have to pick stocks",
    why: fundWhy(intake.risk),
    state: wf.toInvest > 0 ? "do-now" : "later",
  });

  // 8 — Automate.
  steps.push({
    rank: 8,
    title: "Automate it and walk away",
    why: "Set an automatic transfer the day after payday so investing happens before you can spend it. The people who win are not smarter, they just made it automatic and left it alone for decades.",
    state: "do-now",
  });

  return steps.sort((a, b) => a.rank - b.rank);
}

function rothWhy(age: number): string {
  const base =
    "A Roth IRA is a retirement account you open yourself at Fidelity, Schwab, or Vanguard in about 15 minutes. You put in money you have already paid tax on, and then it grows tax-free. You never owe a cent on the gains.";
  if (age < 35) {
    return (
      base +
      " At your age this is enormous. You are in a low tax bracket now, and decades of tax-free compounding is the single biggest advantage you will ever have."
    );
  }
  if (age < 50) return base + " You still have decades of tax-free growth ahead. Fill it every year you can.";
  return base + " Even starting now, tax-free growth beats a regular account, and after 50 you can add extra.";
}

function fundWhy(risk: string): string {
  const core = "Beginners freeze here, thinking they must pick winning stocks. You do not, and you should not. ";
  if (risk === "cautious") {
    return (
      core +
      "A target-date fund (pick the one with your retirement year in the name) is a single fund holding thousands of companies that automatically gets safer as you age. One purchase, done. It leans careful, which fits you."
    );
  }
  if (risk === "growth") {
    return (
      core +
      "A low-cost index fund tracking the whole US market (a total-market or S&P 500 fund) holds thousands of companies in one buy. It swings more year to year, but over decades that growth tilt has rewarded patient investors."
    );
  }
  return (
    core +
    "A target-date fund or a total-market index fund holds thousands of companies in a single purchase and rebalances itself. One buy and you own a slice of the whole economy."
  );
}

export function topAction(steps: GuidanceStep[]): GuidanceStep | null {
  return steps.find((s) => s.state === "do-now") ?? null;
}
