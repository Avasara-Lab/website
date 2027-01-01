export const poCostDefaults = {
  posPerMonth: 600,
  minutesPerPo: 8,
  hourlyCost: 30,
  errorRatePercent: 3,
  costPerError: 65,
} as const;

export const orderdeskPilotUsd = 1500;
export const orderdeskMonthlyUsd = 750;

export type PoCostInputs = {
  posPerMonth: number;
  minutesPerPo: number;
  hourlyCost: number;
  errorRatePercent: number;
  costPerError: number;
};

export type PoCostResult = {
  monthlyKeyingCost: number;
  annualKeyingCost: number;
  monthlyErrorCost: number;
  annualErrorCost: number;
  totalAnnualCost: number;
  hoursPerMonth: number;
  monthlyTotalCost: number;
  pilotPaybackMonths: number | null;
  monthlyAfterPilot: number;
};

function nonNegative(value: number) {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

export function calculatePoCost(inputs: PoCostInputs): PoCostResult {
  const posPerMonth = nonNegative(inputs.posPerMonth);
  const minutesPerPo = nonNegative(inputs.minutesPerPo);
  const hourlyCost = nonNegative(inputs.hourlyCost);
  const errorRate = nonNegative(inputs.errorRatePercent) / 100;
  const costPerError = nonNegative(inputs.costPerError);

  const hoursPerMonth = (posPerMonth * minutesPerPo) / 60;
  const monthlyKeyingCost = hoursPerMonth * hourlyCost;
  const monthlyErrorCost = posPerMonth * errorRate * costPerError;
  const monthlyTotalCost = monthlyKeyingCost + monthlyErrorCost;
  const annualKeyingCost = monthlyKeyingCost * 12;
  const annualErrorCost = monthlyErrorCost * 12;

  return {
    monthlyKeyingCost,
    annualKeyingCost,
    monthlyErrorCost,
    annualErrorCost,
    totalAnnualCost: annualKeyingCost + annualErrorCost,
    hoursPerMonth,
    monthlyTotalCost,
    pilotPaybackMonths: monthlyTotalCost > 0 ? orderdeskPilotUsd / monthlyTotalCost : null,
    monthlyAfterPilot: monthlyTotalCost - orderdeskMonthlyUsd,
  };
}

export function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMonths(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
}

export function poCostSummary(inputs: PoCostInputs, result: PoCostResult) {
  const payback =
    result.pilotPaybackMonths == null
      ? "Pilot payback cannot be estimated from a zero monthly cost."
      : `Estimated months to recover the $1,500 pilot from this monthly cost: ${formatMonths(result.pilotPaybackMonths)}.`;
  return [
    "Manual PO entry cost estimate (USD)",
    "Example inputs can be replaced with your own numbers. This is an estimate, not a quote.",
    `Emailed/PDF/Excel POs per month: ${inputs.posPerMonth}`,
    `Minutes to key and check one PO: ${inputs.minutesPerPo}`,
    `Fully loaded hourly cost: ${formatUsd(inputs.hourlyCost)}`,
    `Error or rework rate: ${inputs.errorRatePercent}%`,
    `Average cost per error: ${formatUsd(inputs.costPerError)}`,
    `Monthly keying cost: ${formatUsd(result.monthlyKeyingCost)}`,
    `Annual keying cost: ${formatUsd(result.annualKeyingCost)}`,
    `Monthly error cost: ${formatUsd(result.monthlyErrorCost)}`,
    `Annual error cost: ${formatUsd(result.annualErrorCost)}`,
    `Total annual cost: ${formatUsd(result.totalAnnualCost)}`,
    `Hours per month: ${formatMonths(result.hoursPerMonth)}`,
    "OrderDesk comparison, presented as an estimate: $1,500 10-day pilot, then $750/month.",
    payback,
    `Estimated monthly difference after the pilot, current monthly cost minus $750: ${formatUsd(result.monthlyAfterPilot)}.`,
  ].join("\n");
}
