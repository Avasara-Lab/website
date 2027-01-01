"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { lintMarkdown, lintXdmSchema, type LintFinding } from "@/lib/xdm-linter";
import { cleanExperienceEventSample, flawedProfileSample, sampleJson } from "@/lib/xdm-samples";
import { trackToolEvent } from "@/lib/tool-analytics";

const ruleChecks = [
  { rule: "required-metadata", label: "Schema $id, title, and description are present" },
  { rule: "experience-event-fields", label: "ExperienceEvent schemas include _id and timestamp" },
  { rule: "primary-identity", label: "Exactly one primary identity is marked" },
  { rule: "identity-namespace", label: "Identity namespace codes are present and have no spaces" },
  { rule: "pii-labels", label: "PII-like field names have a data usage label annotation" },
  { rule: "nesting-depth", label: "Custom objects stay within 4 levels" },
  { rule: "duplicate-fields", label: "Custom field groups do not reuse field names" },
] as const;

export function XdmLinter() {
  const [text, setText] = useState("");
  const [ran, setRan] = useState(false);
  const used = useRef(false);
  const report = useMemo(() => (ran ? lintXdmSchema(text) : null), [ran, text]);

  function markUsed() {
    if (used.current) return;
    used.current = true;
    trackToolEvent("tool_used", "aep-xdm-linter");
  }

  function runLint(next = text) {
    markUsed();
    setText(next);
    setRan(true);
  }

  function exportReport() {
    if (!report) return;
    const blob = new Blob([lintMarkdown(report)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aep-xdm-lint-report.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  const failed = new Set(report?.findings.map((item) => item.rule) ?? []);
  const errors = report?.findings.filter((item) => item.severity === "error") ?? [];
  const warnings = report?.findings.filter((item) => item.severity === "warning") ?? [];
  const passed =
    report && !report.parseError
      ? ruleChecks.filter((item) => {
          if (item.rule === "experience-event-fields" && !report.experienceEvent) return false;
          return !failed.has(item.rule);
        })
      : [];

  return (
    <div className="grid gap-6">
      <p className="inline-flex w-fit rounded-full border border-line bg-cyan-soft px-3 py-2 text-sm font-medium text-navy">
        Runs in your browser. Your schema never leaves your machine.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-semibold text-navy"
          onClick={() => runLint(sampleJson(cleanExperienceEventSample))}
        >
          Load clean ExperienceEvent sample
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-semibold text-navy"
          onClick={() => runLint(sampleJson(flawedProfileSample))}
        >
          Load flawed Profile sample
        </button>
      </div>
      <label className="grid gap-2 text-sm font-medium text-navy">
        XDM schema JSON
        <textarea
          className="min-h-64 w-full rounded-xl border border-line bg-surface p-3 font-mono text-sm text-ink"
          value={text}
          spellCheck={false}
          onChange={(event) => {
            setText(event.target.value);
            setRan(false);
          }}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg bg-btn px-4 text-sm font-semibold text-on-btn"
          onClick={() => runLint()}
        >
          Check schema
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-sm font-semibold text-navy disabled:opacity-50"
          onClick={exportReport}
          disabled={!report}
        >
          Export Markdown report
        </button>
      </div>

      {report ? (
        <div className="grid gap-4" aria-live="polite">
          <ResultGroup title="Errors" items={errors} empty="No errors." />
          <ResultGroup title="Warnings" items={warnings} empty="No warnings." />
          <section className="panel rounded-xl p-5">
            <h2 className="text-xl font-semibold text-navy">Passed</h2>
            {passed.length ? (
              <ul className="mt-3 grid gap-2 text-sm text-ink">
                {passed.map((item) => (
                  <li key={item.rule}>{item.label}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">No checks passed.</p>
            )}
          </section>
        </div>
      ) : null}

      <p className="text-sm leading-6 text-muted">
        Adobe, AEP, and XDM are trademarks of Adobe. This tool is not affiliated with Adobe.
      </p>
      <Link
        href="/adobe?utm_source=tool&utm_medium=cta&utm_campaign=xdm-linter"
        className="inline-flex min-h-11 w-fit items-center rounded-lg bg-btn px-4 text-sm font-semibold text-on-btn"
        onClick={() => trackToolEvent("tool_cta_click", "aep-xdm-linter")}
      >
        Need hands-on AEP, AJO or CJA delivery? Talk to our independent Adobe specialists (not an Adobe partner).
      </Link>
    </div>
  );
}

function ResultGroup({ title, items, empty }: { title: string; items: LintFinding[]; empty: string }) {
  return (
    <section className="panel rounded-xl p-5">
      <h2 className="text-xl font-semibold text-navy">{title}</h2>
      {items.length ? (
        <ul className="mt-3 grid gap-4">
          {items.map((item, index) => (
            <li key={`${item.rule}-${index}`}>
              <p className="font-semibold text-navy">
                {item.title}
                {item.heuristic ? <span className="ml-2 text-xs font-medium text-muted">Heuristic</span> : null}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted">{item.explanation}</p>
              <p className="mt-1 text-sm leading-6 text-ink">Fix: {item.fix}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">{empty}</p>
      )}
    </section>
  );
}
