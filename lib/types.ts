// Compass — core domain types (v2: income/expenses -> waterfall)

export type RiskComfort = "cautious" | "balanced" | "growth";

export type Intake = {
  age: number;
  retireAge: number;

  /** Take-home income per month. */
  income: number;
  /** Total living expenses per month (rent, food, bills, everything). */
  expenses: number;

  /** High-interest debt: total balance and its interest rate (APR %). */
  debtBalance: number;
  debtApr: number;

  /** How much they already have in an emergency fund. */
  emergencySaved: number;

  /** Do they have a 401k/403b match available, and are they using it. */
  hasMatch: boolean;
  usingMatch: boolean;
  /** Employer match as a % of pay (typical 3-6%). */
  matchPct: number;

  hasRoth: boolean;
  /** Do they have an HSA-eligible (high-deductible) health plan? */
  hsaEligible: boolean;

  risk: RiskComfort;
};

/** The computed money plan: how their free cash should flow, in order. */
export type Waterfall = {
  freeCash: number;            // income - expenses
  toDebt: number;              // suggested monthly toward high-interest debt (NOW)
  toEmergency: number;         // suggested monthly toward the 6-month fund (NOW)
  toInvest: number;            // what's left to invest RIGHT NOW (during debt/fund phase)
  /**
   * Your long-term monthly investing rate, once the (temporary) debt payoff and
   * emergency-fund phases are done. This is what the growth chart projects,
   * because a small debt cleared in a few months should not cripple a 40-year
   * projection. Equals free cash minus any ongoing HSA set-aside.
   */
  steadyStateInvest: number;
  /** Roughly how many months until you reach that steady-state rate. */
  monthsToSteadyState: number;
  emergencyTarget: number;     // 6 x monthly expenses
  emergencyGap: number;        // target - saved
  hsaSuggestedMonthly: number; // suggested monthly HSA set-aside
  overspending: boolean;       // expenses >= income
};

export type DebtPlan = {
  balance: number;
  apr: number;
  /** Months to clear at the suggested monthly payment. */
  months: number;
  /** Total interest paid over that time. */
  totalInterest: number;
  /** Does its rate beat expected market returns (should pay first)? */
  beatsMarket: boolean;
};

export type Projection = {
  points: { age: number; balance: number; contributed: number }[];
  finalBalance: number;
  totalContributed: number;
  totalGrowth: number;
  annualReturn: number;
};

export type GuidanceStep = {
  title: string;
  why: string;
  state: "do-now" | "done" | "later";
  figure?: string;
  rank: number;
};

export type CostOfWaiting = {
  years: number;
  delayedBalance: number;
  lost: number;
};

export type Plan = {
  intake: Intake;
  waterfall: Waterfall;
  debtPlan: DebtPlan | null;
  projection: Projection;
  guidance: GuidanceStep[];
  costOfWaiting: CostOfWaiting;
  headline: string;
};
