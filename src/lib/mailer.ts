import { Resend } from "resend";
import {
  enquirySubject,
  enquiryText,
  extractEmailAddress,
  type Enquiry,
} from "./enquiry";

export type MailConfig = {
  apiKey: string;
  to: string;
  from: string;
};

export type Mailer = {
  send(enquiry: Enquiry, submittedAt: string): Promise<{ id: string }>;
};

export type OutboundEmail = {
  to: string;
  cc?: string;
  subject: string;
  text: string;
  replyTo?: string;
  attachments?: { filename: string; content: string; contentType?: string }[];
};

export type ResendSender = {
  send(message: OutboundEmail): Promise<{ id: string }>;
};

type ResendPayload = {
  from: string;
  to: string[];
  cc?: string[];
  replyTo?: string;
  subject: string;
  text: string;
  attachments?: { filename: string; content: string; contentType?: string }[];
};

export type ResendErrorLike = {
  message?: string;
  name?: string;
  statusCode?: number | null;
};

type ResendLike = {
  emails: {
    send: (payload: ResendPayload) => Promise<{
      data: { id: string } | null;
      error: ResendErrorLike | null;
    }>;
  };
};

export const verifiedFromAddress = "Avasara Lab <hello@avasaralab.com>";

export type DeliveryReason = {
  name: string;
  statusCode: number | null;
};

export class ResendSendError extends Error {
  readonly reason: DeliveryReason;

  constructor(error: ResendErrorLike | null, fallbackName = "unknown") {
    super(error?.message ?? "Resend did not return a message id");
    this.name = "ResendSendError";
    this.reason = {
      name: typeof error?.name === "string" && error.name ? error.name : fallbackName,
      statusCode: typeof error?.statusCode === "number" ? error.statusCode : null,
    };
  }
}

export function resolveFromAddress(raw: string | undefined): string {
  const from = raw?.trim() ?? "";
  const address = extractEmailAddress(from)?.toLowerCase() ?? "";
  if (from && !from.includes(",") && address.endsWith("@avasaralab.com")) {
    return from;
  }
  return verifiedFromAddress;
}

export function readMailConfig(
  env: Record<string, string | undefined> = process.env,
): MailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim() ?? "";
  const to = env.CONTACT_TO_EMAIL?.trim() ?? "";
  if (!apiKey || apiKey.length > 200) return null;
  if (!to || to.includes(",") || !extractEmailAddress(to) || to !== extractEmailAddress(to)) {
    return null;
  }
  return { apiKey, to, from: resolveFromAddress(env.CONTACT_FROM_EMAIL) };
}

/** Sender for mail that is not a contact enquiry. `CONTACT_TO_EMAIL` is not required. */
export const defaultEnquiryCcEmail = "theraqeshsuthar@gmail.com";

/** CC for internal enquiry and booking notifications. Unset uses the default. Blank disables the copy. */
export function enquiryCcEmail(
  env: Record<string, string | undefined> = process.env,
  recipient?: string,
) {
  const raw = env.ENQUIRY_CC_EMAIL;
  const value = raw === undefined ? defaultEnquiryCcEmail : raw.trim();
  if (!value) return null;
  const address = extractEmailAddress(value);
  if (!address || value.includes(",") || value !== address) return null;
  if (recipient && address.toLowerCase() === recipient.toLowerCase()) return null;
  return address;
}

export function readSenderConfig(
  env: Record<string, string | undefined> = process.env,
): { apiKey: string; from: string } | null {
  const apiKey = env.RESEND_API_KEY?.trim() ?? "";
  if (!apiKey || apiKey.length > 200) return null;
  return { apiKey, from: resolveFromAddress(env.CONTACT_FROM_EMAIL) };
}

export function createResendSender(
  config: { apiKey: string; from: string },
  client?: ResendLike,
): ResendSender {
  const resend = client ?? new Resend(config.apiKey);
  return {
    async send(message) {
      const to = extractEmailAddress(message.to);
      if (!to || message.to.includes(",") || message.to.trim() !== to) {
        throw new Error("The recipient must be a single email address.");
      }
      const payload: ResendPayload = {
        from: config.from,
        to: [to],
        subject: message.subject,
        text: message.text,
      };
      const cc = message.cc ? extractEmailAddress(message.cc) : null;
      if (cc && message.cc?.trim() === cc && cc.toLowerCase() !== to.toLowerCase()) {
        payload.cc = [cc];
      }
      if (message.replyTo) payload.replyTo = message.replyTo;
      if (message.attachments?.length) payload.attachments = message.attachments;
      const { data, error } = await resend.emails.send(payload);
      if (error || !data?.id) {
        console.error("Resend send failed", error ?? { message: "Resend did not return a message id" });
        throw new ResendSendError(error, error ? "unknown" : "missing_message_id");
      }
      return { id: data.id };
    },
  };
}

export function createResendMailer(config: MailConfig, client?: ResendLike): Mailer {
  const sender = createResendSender(config, client);
  return {
    async send(enquiry, submittedAt) {
      const cc = enquiryCcEmail(process.env, config.to);
      return sender.send({
        to: config.to,
        cc: cc ?? undefined,
        replyTo: enquiry.email,
        subject: enquirySubject(enquiry),
        text: enquiryText(enquiry, submittedAt),
      });
    },
  };
}
