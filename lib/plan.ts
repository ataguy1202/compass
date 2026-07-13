// Compass — plan builder (v2): waterfall + debt plan + projection + guidance.

import type { Intake, Plan } from "./types";
import { project, costOfWaiting } from "./projection";
import { buildWaterfall, buildDebtPlan } from "./waterfall";
import { buildGuidance } from "./guidance";

export function buildPlan(intake: Intake): Plan {
  const waterfall = buildWaterfall(intake);
  const debtPlan = buildDebtPlan(intake, waterfall.toDebt);
  // The chart projects your STEADY-STATE investing rate: what you will invest
  // every month once debt is paid off and the emergency fund is full. Those
  // phases are temporary, so they should not distort a decades-long projection.
  const monthly = waterfall.steadyStateInvest;
  const projection = project({ ...intake, monthly });
  const guidance = buildGuidance(intake, waterfall, debtPlan);
  const waiting = costOfWaiting({ ...intake, monthly }, 5);

  const growthShare = projection.finalBalance
    ? Math.round((projection.totalGrowth / projection.finalBalance) * 100)
    : 0;

  const headline =
    monthly > 0
      ? `Investing $${monthly.toLocaleString()}/month, you could reach $${Math.round(
          projection.finalBalance,
        ).toLocaleString()} by ${intake.retireAge}, and ${growthShare}% of that is growth you never worked for.`
      : `Let's free up room to invest first. Here is your order of operations.`;

  return { intake, waterfall, debtPlan, projection, guidance, costOfWaiting: waiting, headline };
}

export const DEFAULT_INTAKE: Intake = {
  age: 25,
  retireAge: 65,
  income: 4000,
  expenses: 2800,
  debtBalance: 0,
  debtApr: 22,
  emergencySaved: 500,
  hasMatch: true,
  usingMatch: false,
  matchPct: 4,
  hasRoth: false,
  hsaEligible: false,
  risk: "balanced",
};
