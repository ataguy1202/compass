// Compass — compound growth projection.
//
// Projects a fixed monthly contribution from the current age to retireAge.
// The monthly amount is passed in (it comes from the waterfall's toInvest).

import type { Intake, Projection, RiskComfort, CostOfWaiting } from "./types";

const RETURN_BY_RISK: Record<RiskComfort, number> = {
  cautious: 0.05,
  balanced: 0.07,
  growth: 0.085,
};

type ProjectInput = Intake & { monthly: number };

export function project(input: ProjectInput): Projection {
  const annualReturn = RETURN_BY_RISK[input.risk];
  const monthlyRate = annualReturn / 12;
  const years = Math.max(1, input.retireAge - input.age);
  const months = years * 12;

  const points: { age: number; balance: number; contributed: number }[] = [
    { age: input.age, balance: 0, contributed: 0 },
  ];

  let balance = 0;
  let contributed = 0;
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + monthlyRate) + input.monthly;
    contributed += input.monthly;
    if (m % 12 === 0) {
      points.push({ age: input.age + m / 12, balance, contributed });
    }
  }

  return {
    points,
    finalBalance: balance,
    totalContributed: contributed,
    totalGrowth: balance - contributed,
    annualReturn,
  };
}

export function costOfWaiting(input: ProjectInput, waitYears: number): CostOfWaiting {
  const now = project(input);
  const delayed = project({ ...input, age: input.age + waitYears });
  return {
    years: waitYears,
    delayedBalance: delayed.finalBalance,
    lost: now.finalBalance - delayed.finalBalance,
  };
}
