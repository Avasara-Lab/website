import { isValidEmail } from "./enquiry";

export const launchListLimits = {
  email: 254,
  honeypot: 200,
} as const;

export const launchListMaxBodyBytes = 4_096;

export const launchListMessages = {
  failed: "We could not add you to the launch list. Nothing was stored. You can try again.",
  unavailable: "Launch-list delivery is not configured, so this signup was not sent.",
  rateLimited: "Too many signups were sent from this network. Wait a few minutes and try again.",
  tooLarge: "That signup is too large to send.",
  network: "The signup could not reach the server. Check your connection and try again.",
  invalidEmail: "Enter a valid email address.",
  skipped: "Signup recorded in this environment. Email delivery is not configured, so the lab inbox was not notified.",
  joined: "You are on the launch list. We will write when a new tool or agent ships.",
} as const;

const knownMessages = new Set<string>(Object.values(launchListMessages));

export type LaunchListSignup = {
  email: string;
};

export type LaunchListParseResult =
  | { ok: true; signup: LaunchListSignup }
  | { ok: false; honeypot: true }
  | { ok: false; honeypot?: false; email: string };

export function parseLaunchListSignup(input: unknown): LaunchListParseResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, email: launchListMessages.invalidEmail };
  }

  const record = input as Record<string, unknown>;
  if (isHoneypotTripped(record.company_website)) {
    return { ok: false, honeypot: true };
  }

  if (typeof record.email !== "string") {
    return { ok: false, email: launchListMessages.invalidEmail };
  }
  if (/[\u0000-\u001F\u007F]/.test(record.email)) {
    return { ok: false, email: launchListMessages.invalidEmail };
  }

  const email = record.email.trim().toLowerCase();
  if (!email || email.length > launchListLimits.email || !isValidEmail(email)) {
    return { ok: false, email: launchListMessages.invalidEmail };
  }

  return { ok: true, signup: { email } };
}

export function launchListSubject(): string {
  return "[Avasara enquiry] Avasara Lab launch list signup";
}

export function launchListText(email: string, submittedAt: string): string {
  return [
    "Avasara Lab launch list signup",
    "",
    `Email: ${email}`,
    `Submitted: ${submittedAt}`,
    "",
  ].join("\n");
}

export type LaunchListOutcome =
  | { type: "joined"; skipped: boolean }
  | { type: "invalid"; email: string }
  | { type: "failed"; message: string };

export function launchListOutcome(status: number, body: unknown): LaunchListOutcome {
  const record = typeof body === "object" && body !== null ? (body as Record<string, unknown>) : null;
  if (status >= 200 && status < 300 && record?.subscribed === true) {
    return { type: "joined", skipped: record.delivery === "skipped" };
  }
  if (status === 400 && record && typeof record.email === "string") {
    return { type: "invalid", email: record.email };
  }
  const message =
    typeof record?.message === "string" && knownMessages.has(record.message)
      ? record.message
      : launchListMessages.failed;
  return { type: "failed", message };
}

function isHoneypotTripped(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value !== "string") return true;
  return value.trim().length > 0;
}
