import {
  launchListMaxBodyBytes,
  launchListMessages,
  launchListSubject,
  launchListText,
  parseLaunchListSignup,
} from "./launch-list";
import { ResendSendError, type DeliveryReason } from "./mailer";
import { clientRateKey, type RateLimiter } from "./rate-limit";

export type LaunchListMailer = {
  send(email: string, submittedAt: string): Promise<{ id: string }>;
};

export type LaunchListDeps = {
  mailer: LaunchListMailer | null;
  limiter: RateLimiter;
  allowUnconfigured?: boolean;
  now?: () => Date;
  rateKey?: (request: Request) => string;
};

export async function handleLaunchListRequest(
  request: Request,
  deps: LaunchListDeps,
): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json({ subscribed: false, error: "unsupported", message: launchListMessages.failed }, 415);
  }

  const claimedLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(claimedLength) && claimedLength > launchListMaxBodyBytes) {
    return json({ subscribed: false, error: "payload", message: launchListMessages.tooLarge }, 413);
  }

  const limit = await deps.limiter.consume((deps.rateKey ?? clientRateKey)(request));
  if (!limit.allowed) {
    return json(
      { subscribed: false, error: "rate_limit", message: launchListMessages.rateLimited },
      429,
      { "retry-after": String(limit.retryAfterSeconds) },
    );
  }

  const raw = await readLimitedBody(request);
  if (raw === null) {
    return json({ subscribed: false, error: "payload", message: launchListMessages.tooLarge }, 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json(
      {
        subscribed: false,
        error: "validation",
        message: launchListMessages.failed,
        email: launchListMessages.invalidEmail,
      },
      400,
    );
  }

  const parsed = parseLaunchListSignup(payload);
  if (!parsed.ok && parsed.honeypot) {
    return json({ subscribed: false, accepted: true }, 200);
  }
  if (!parsed.ok) {
    return json(
      {
        subscribed: false,
        error: "validation",
        message: launchListMessages.failed,
        email: parsed.email,
      },
      400,
    );
  }

  if (!deps.mailer) {
    if (deps.allowUnconfigured) {
      console.info(`launch list signup accepted without email delivery email=${parsed.signup.email}`);
      return json({ subscribed: true, delivery: "skipped" }, 200);
    }
    return json(
      { subscribed: false, error: "delivery", message: launchListMessages.unavailable },
      503,
    );
  }

  const submittedAt = (deps.now ?? (() => new Date()))().toISOString();
  try {
    const result = await deps.mailer.send(parsed.signup.email, submittedAt);
    if (!result.id) {
      return json(
        {
          subscribed: false,
          error: "delivery",
          message: launchListMessages.failed,
          reason: { name: "missing_message_id", statusCode: null },
        },
        502,
      );
    }
    console.info(`launch list signup accepted by email provider id=${result.id}`);
    return json({ subscribed: true }, 200);
  } catch (error) {
    console.error("launch list delivery failed", error);
    return json(
      {
        subscribed: false,
        error: "delivery",
        message: launchListMessages.failed,
        reason: deliveryReason(error),
      },
      502,
    );
  }
}

async function readLimitedBody(request: Request): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > launchListMaxBodyBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function deliveryReason(error: unknown): DeliveryReason {
  if (error instanceof ResendSendError) return error.reason;
  return { name: "unknown", statusCode: null };
}

function json(body: unknown, status: number, extraHeaders?: Record<string, string>) {
  return Response.json(body, {
    status,
    headers: {
      "cache-control": "no-store",
      ...extraHeaders,
    },
  });
}

export { launchListSubject, launchListText };
