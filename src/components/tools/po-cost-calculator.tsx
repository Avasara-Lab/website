"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  calculatePoCost,
  formatMonths,
  formatUsd,
  poCostDefaults,
  poCostSummary,
  type PoCostInputs,
} from "@/lib/po-cost";
import { trackToolEvent } from "@/lib/tool-analytics";

const fields: { key: keyof PoCostInputs; label: string; suffix: string }[] = [
  { key: "posPerMonth", label: "Emailed/PDF/Excel POs per month", suffix: "POs" },
  { key: "minutesPerPo", label: "Minutes to key and check one PO", suffix: "minutes" },
  { key: "hourlyCost", label: "Fully loaded hourly cost of a CSR or inside sales rep", suffix: "USD" },
  { key: "errorRatePercent", label: "Error or rework rate", suffix: "percent" },
  { key: "costPerError", label: "Average cost per error", suffix: "USD" },
];

export function PoCostCalculator() {
  const [inputs, setInputs] = useState<PoCostInputs>({ ...poCostDefaults });
  const [copied, setCopied] = useState(false);
  const used = useRef(false);
  const result = useMemo(() => calculatePoCost(inputs), [inputs]);

  function markUsed() {
    if (used.current) return;
    used.current = true;
    trackToolEvent("tool_used", "po-cost-calculator");
  }

  useEffect(() => {
    if (used.current) return;
    used.current = true;
    trackToolEvent("tool_used", "po-cost-calculator");
  }, []);

  function update(key: keyof PoCostInputs, raw: string) {
    markUsed();
    const value = raw === "" ? 0 : Number(raw);
    setInputs((current) => ({ ...current, [key]: Number.isFinite(value) ? value : 0 }));
  }

  async function copySummary() {
    markUsed();
    await navigator.clipboard.writeText(poCostSummary(inputs, result));
    setCopied(true);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form className="panel rounded-xl p-5" onSubmit={(event) => event.preventDefault()}>
        <p className="text-sm leading-6 text-muted">
          Example defaults, replace with your own numbers. Amounts are in USD.
        </p>
        <div className="mt-5 grid gap-4">
          {fields.map((field) => (
            <label key={field.key} className="grid gap-2 text-sm font-medium text-navy">
              {field.label}
              <span className="flex items-center gap-2">
                <input
                  className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-base text-ink"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={inputs[field.key]}
                  onChange={(event) => update(field.key, event.target.value)}
                />
                <span className="w-16 shrink-0 text-xs font-normal text-muted">{field.suffix}</span>
              </span>
            </label>
          ))}
        </div>
      </form>

      <div className="grid gap-4">
        <section className="panel rounded-xl p-5" aria-live="polite">
          <h2 className="text-xl font-semibold text-navy">Estimated cost</h2>
          <p className="mt-2 text-sm text-muted">All figures are USD.</p>
          <dl className="mt-4 grid gap-3 text-sm">
            <Row label="Monthly keying cost" value={formatUsd(result.monthlyKeyingCost)} />
            <Row label="Annual keying cost" value={formatUsd(result.annualKeyingCost)} />
            <Row label="Monthly error cost" value={formatUsd(result.monthlyErrorCost)} />
            <Row label="Annual error cost" value={formatUsd(result.annualErrorCost)} />
            <Row label="Total annual cost" value={formatUsd(result.totalAnnualCost)} />
            <Row label="Hours per month" value={formatMonths(result.hoursPerMonth)} />
          </dl>
          <button
            type="button"
            className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-semibold text-navy"
            onClick={() => void copySummary()}
          >
            {copied ? "Summary copied" : "Copy summary"}
          </button>
        </section>

        <section className="panel rounded-xl p-5">
          <h2 className="text-xl font-semibold text-navy">OrderDesk comparison</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Estimate only. This compares your current monthly cost with OrderDesk’s $1,500 10-day pilot and $750/month. It assumes that monthly cost is the amount being compared, and it is not a savings guarantee.
          </p>
          <dl className="mt-4 grid gap-3 text-sm">
            <Row
              label="Months to recover the $1,500 pilot"
              value={result.pilotPaybackMonths == null ? "Not estimated" : formatMonths(result.pilotPaybackMonths)}
            />
            <Row label="Current monthly cost minus $750" value={formatUsd(result.monthlyAfterPilot)} />
          </dl>
          <Link
            href="/orderdesk?utm_source=tool&utm_medium=cta&utm_campaign=po-cost-calc"
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-btn px-4 text-sm font-semibold text-on-btn"
            onClick={() => trackToolEvent("tool_cta_click", "po-cost-calculator")}
          >
            Test OrderDesk on 50 of your real POs in 10 days
          </Link>
        </section>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-navy">{value}</dd>
    </div>
  );
}
