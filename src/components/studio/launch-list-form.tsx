"use client";

import { useId, useState } from "react";
import {
  launchListMessages,
  launchListOutcome,
  parseLaunchListSignup,
} from "@/lib/launch-list";

type Status = "idle" | "submitting" | "joined" | "skipped" | "failed";

export function LaunchListForm() {
  const emailId = useId();
  const errorId = useId();
  const [email, setEmail] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [failureMessage, setFailureMessage] = useState<string>(launchListMessages.failed);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const parsed = parseLaunchListSignup({ email, company_website: companyWebsite });
    if (!parsed.ok && parsed.honeypot) {
      setStatus("failed");
      setFailureMessage(launchListMessages.failed);
      return;
    }
    if (!parsed.ok) {
      setError(parsed.email);
      setStatus("idle");
      return;
    }

    setError(null);
    setStatus("submitting");
    try {
      const response = await fetch("/api/launch-list", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: parsed.signup.email, company_website: companyWebsite }),
      });
      const body: unknown = await response.json().catch(() => null);
      const outcome = launchListOutcome(response.status, body);
      if (outcome.type === "joined") {
        setStatus(outcome.skipped ? "skipped" : "joined");
        return;
      }
      if (outcome.type === "invalid") {
        setError(outcome.email);
        setStatus("idle");
        return;
      }
      setFailureMessage(outcome.message);
      setStatus("failed");
    } catch {
      setFailureMessage(launchListMessages.network);
      setStatus("failed");
    }
  }

  if (status === "joined" || status === "skipped") {
    return (
      <p className="rounded-2xl border border-line bg-surface px-5 py-4 text-sm leading-6 text-navy" role="status">
        {status === "skipped" ? launchListMessages.skipped : launchListMessages.joined}
      </p>
    );
  }

  return (
    <form className="grid gap-3" onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={emailId}>
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
            if (status === "failed") setStatus("idle");
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          placeholder="you@company.com"
          className="min-h-12 flex-1 rounded-xl border border-line bg-surface px-4 text-sm text-navy outline-none placeholder:text-muted focus:border-cyan"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-btn px-5 text-sm font-semibold text-on-btn hover:bg-btn-hover disabled:opacity-70"
        >
          {status === "submitting" ? "Joining…" : "Join the launch list"}
        </button>
      </div>
      <div className="hidden" aria-hidden="true">
        <label>
          Company website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={companyWebsite}
            onChange={(event) => setCompanyWebsite(event.target.value)}
          />
        </label>
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {status === "failed" ? (
        <p className="text-sm text-danger" role="alert">
          {failureMessage}
        </p>
      ) : (
        <p className="text-sm leading-6 text-muted">
          New tools, software, agents, and bots. No invented metrics, no rented list.
        </p>
      )}
    </form>
  );
}
