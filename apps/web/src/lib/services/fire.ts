import { prisma } from "@finfreedom/database";

export interface MonteCarloParams {
  currentNetWorth: number;
  monthlyContribution: number;
  monthlyExpenses: number;
  targetNetWorth: number;
  returnRate: number;
  inflationRate: number;
  volatility: number;
  years: number;
  simulations: number;
}

export interface MonteCarloResult {
  successRate: number;
  medianYears: number;
  p10Years: number;
  p90Years: number;
  medianFinalNetWorth: number;
  projections: number[][];
}

function randomNormal(mean: number, std: number) {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + z * std;
}

export function runMonteCarlo(params: MonteCarloParams): MonteCarloResult {
  const {
    currentNetWorth,
    monthlyContribution,
    monthlyExpenses,
    targetNetWorth,
    returnRate,
    inflationRate,
    volatility,
    years,
    simulations,
  } = params;

  const monthlyReturn = returnRate / 100 / 12;
  const monthlyVol = volatility / 100 / Math.sqrt(12);
  const months = years * 12;
  let successCount = 0;
  const yearsToFI: number[] = [];
  const finalValues: number[] = [];
  const sampleProjections: number[][] = [];

  for (let sim = 0; sim < simulations; sim++) {
    let netWorth = currentNetWorth;
    let expenses = monthlyExpenses;
    let reachedFI = false;
    let fiMonth = months;
    const projection: number[] = [netWorth];

    for (let m = 1; m <= months; m++) {
      const r = randomNormal(monthlyReturn, monthlyVol);
      netWorth = netWorth * (1 + r) + monthlyContribution;
      if (m % 12 === 0) expenses *= 1 + inflationRate / 100;

      if (!reachedFI && netWorth >= targetNetWorth) {
        reachedFI = true;
        fiMonth = m;
      }

      if (m % 12 === 0) projection.push(netWorth);
    }

    if (reachedFI) successCount++;
    yearsToFI.push(fiMonth / 12);
    finalValues.push(netWorth);
    if (sim < 5) sampleProjections.push(projection);
  }

  yearsToFI.sort((a, b) => a - b);
  finalValues.sort((a, b) => a - b);

  return {
    successRate: (successCount / simulations) * 100,
    medianYears: yearsToFI[Math.floor(simulations / 2)],
    p10Years: yearsToFI[Math.floor(simulations * 0.1)],
    p90Years: yearsToFI[Math.floor(simulations * 0.9)],
    medianFinalNetWorth: finalValues[Math.floor(simulations / 2)],
    projections: sampleProjections,
  };
}

const HISTORICAL_RETURNS = [
  0.26, -0.15, 0.05, 0.31, 0.18, -0.09, 0.12, 0.16, -0.04, 0.22,
  0.11, -0.22, 0.28, 0.10, 0.04, 0.15, -0.37, 0.26, 0.15, 0.02,
  0.14, 0.18, 0.32, 0.13, 0.01, 0.12, 0.16, 0.29, -0.06, 0.20,
];

export function runHistoricalBacktest(
  currentNetWorth: number,
  monthlyContribution: number,
  targetNetWorth: number,
  startYear = 1994
): { success: boolean; years: number; finalNetWorth: number; path: number[] } {
  let netWorth = currentNetWorth;
  const path = [netWorth];

  for (let i = 0; i < HISTORICAL_RETURNS.length; i++) {
    for (let m = 0; m < 12; m++) {
      netWorth = netWorth * (1 + HISTORICAL_RETURNS[i] / 12) + monthlyContribution;
    }
    path.push(netWorth);
    if (netWorth >= targetNetWorth) {
      return { success: true, years: i + 1, finalNetWorth: netWorth, path };
    }
  }

  return { success: false, years: HISTORICAL_RETURNS.length, finalNetWorth: netWorth, path };
}

export interface StressTestScenario {
  name: string;
  successRate: number;
  medianYears: number;
}

export function runStressTests(baseParams: MonteCarloParams): StressTestScenario[] {
  const scenarios: { name: string; overrides: Partial<MonteCarloParams> }[] = [
    { name: "Market Crash -30%", overrides: { currentNetWorth: baseParams.currentNetWorth * 0.7, volatility: 25 } },
    { name: "Job Loss 6 Bulan", overrides: { monthlyContribution: baseParams.monthlyContribution * 0.5 } },
    { name: "Inflasi +5%", overrides: { inflationRate: baseParams.inflationRate + 5, monthlyExpenses: baseParams.monthlyExpenses * 1.15 } },
    { name: "Return Rendah 4%", overrides: { returnRate: 4, volatility: 12 } },
    { name: "Pensiun Lebih Awal (-5 thn)", overrides: { years: baseParams.years - 5 } },
  ];

  return scenarios.map(({ name, overrides }) => {
    const result = runMonteCarlo({ ...baseParams, ...overrides, simulations: 500 });
    return { name, successRate: result.successRate, medianYears: result.medianYears };
  });
}

export function calculatePPh21(annualIncome: number): number {
  const brackets = [
    { limit: 60_000_000, rate: 0.05 },
    { limit: 250_000_000, rate: 0.15 },
    { limit: 500_000_000, rate: 0.25 },
    { limit: 5_000_000_000, rate: 0.3 },
    { limit: Infinity, rate: 0.35 },
  ];

  let tax = 0;
  let remaining = annualIncome;
  let prev = 0;

  for (const bracket of brackets) {
    const taxable = Math.min(remaining, bracket.limit - prev);
    if (taxable <= 0) break;
    tax += taxable * bracket.rate;
    remaining -= taxable;
    prev = bracket.limit;
  }

  return tax;
}

export function calculateFireNumber(monthlyExpenses: number, withdrawalRate = 4): number {
  return (monthlyExpenses * 12) / (withdrawalRate / 100);
}

export async function getFireProjection(userId: string) {
  const plan = await prisma.firePlan.findUnique({ where: { userId } });
  if (!plan) return null;

  const { getNetWorth } = await import("./finance");
  const nw = await getNetWorth(userId);
  const fireNumber = plan.fireNumber || calculateFireNumber(plan.monthlyExpenses, plan.withdrawalRate);
  const monthlyContribution = plan.monthlyIncome - plan.monthlyExpenses;
  const yearsToRetirement = plan.retirementAge - plan.currentAge;

  const monteCarlo = runMonteCarlo({
    currentNetWorth: nw.total,
    monthlyContribution: Math.max(0, monthlyContribution),
    monthlyExpenses: plan.monthlyExpenses,
    targetNetWorth: fireNumber,
    returnRate: plan.returnRate,
    inflationRate: plan.inflationRate,
    volatility: 15,
    years: yearsToRetirement,
    simulations: 1000,
  });

  const backtest = runHistoricalBacktest(nw.total, Math.max(0, monthlyContribution), fireNumber);
  const stressTests = runStressTests({
    currentNetWorth: nw.total,
    monthlyContribution: Math.max(0, monthlyContribution),
    monthlyExpenses: plan.monthlyExpenses,
    targetNetWorth: fireNumber,
    returnRate: plan.returnRate,
    inflationRate: plan.inflationRate,
    volatility: 15,
    years: yearsToRetirement,
    simulations: 500,
  });

  const progress = fireNumber > 0 ? (nw.total / fireNumber) * 100 : 0;

  return {
    plan,
    currentNetWorth: nw.total,
    fireNumber,
    progress: Math.min(100, progress),
    monthlyContribution,
    monteCarlo,
    backtest,
    stressTests,
    estimatedFIYear: new Date().getFullYear() + monteCarlo.medianYears,
  };
}

export function runWhatIf(
  base: MonteCarloParams,
  changes: Partial<MonteCarloParams>
): MonteCarloResult {
  return runMonteCarlo({ ...base, ...changes, simulations: 500 });
}
