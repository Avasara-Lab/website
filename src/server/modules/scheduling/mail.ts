import { buildIcs } from "@/lib/scheduling/ics";
import { publicSiteOrigin, schedulingNotifyEmail } from "@/lib/scheduling/config";
import { formatInZone } from "@/lib/scheduling/timezone";
import { createResendSender, readSenderConfig, ResendSendError } from "@/lib/mailer";

export type BookingMailInput = {
  bookingId: string;
  title: string;
  start: Date;
  end: Date;
  inviteeName: string;
  inviteeEmail: string;
  inviteeTimezone: string;
  hostTimezone: string;
  location: string;
  company: string;
  notes: string;
  cancelToken: string;
  rescheduleToken: string;
  kind: "confirmed" | "rescheduled" | "cancelled";
};

export async function sendBookingEmails(input: BookingMailInput) {
  const senderConfig = readSenderConfig();
  if (!senderConfig) {
    return { invitee: null, host: null, configured: false };
  }
  const sender = createResendSender(senderConfig);
  const origin = publicSiteOrigin();
  const notify = schedulingNotifyEmail();
  const ics = buildIcs({
    uid: `${input.bookingId}@avasaralab.com`,
    title: `${input.title} · Avasara Lab`,
    description: mailDescription(input, origin),
    location: input.location,
    start: input.start,
    end: input.end,
    organizerEmail: notify,
    attendeeEmail: input.inviteeEmail,
  });
  const attachments =
    input.kind === "cancelled"
      ? undefined
      : [{ filename: "invite.ics", content: Buffer.from(ics).toString("base64"), contentType: "text/calendar" }];

  const invitee = await sendOne(sender, {
    to: input.inviteeEmail,
    replyTo: notify,
    subject: inviteeSubject(input),
    text: inviteeText(input, origin),
    attachments,
  });
  const host = await sendOne(sender, {
    to: notify,
    replyTo: input.inviteeEmail,
    subject: hostSubject(input),
    text: hostText(input, origin),
    attachments,
  });
  return { invitee, host, configured: true };
}

async function sendOne(
  sender: ReturnType<typeof createResendSender>,
  message: {
    to: string;
    replyTo: string;
    subject: string;
    text: string;
    attachments?: { filename: string; content: string; contentType?: string }[];
  },
) {
  try {
    return await sender.send(message);
  } catch (error) {
    console.error("scheduling email failed", error instanceof ResendSendError ? error.reason : error);
    return null;
  }
}

function inviteeSubject(input: BookingMailInput) {
  if (input.kind === "cancelled") return `Cancelled: ${input.title}`;
  if (input.kind === "rescheduled") return `Rescheduled: ${input.title}`;
  return `Confirmed: ${input.title}`;
}

function hostSubject(input: BookingMailInput) {
  if (input.kind === "cancelled") return `Cancelled booking: ${input.title} with ${input.inviteeName}`;
  if (input.kind === "rescheduled") return `Rescheduled booking: ${input.title} with ${input.inviteeName}`;
  return `New booking: ${input.title} with ${input.inviteeName}`;
}

function inviteeText(input: BookingMailInput, origin: string) {
  const when = formatWhen(input.start, input.inviteeTimezone);
  const lines = [
    input.kind === "cancelled"
      ? `Your ${input.title} booking is cancelled.`
      : input.kind === "rescheduled"
        ? `Your ${input.title} booking has a new time.`
        : `Your ${input.title} booking is confirmed.`,
    "",
    `When: ${when} (${input.inviteeTimezone})`,
    `Where: ${input.location}`,
    `Name: ${input.inviteeName}`,
    `Email: ${input.inviteeEmail}`,
  ];
  if (input.kind !== "cancelled") {
    lines.push(
      "",
      `Cancel: ${origin}/book/cancel/${input.cancelToken}`,
      `Reschedule: ${origin}/book/reschedule/${input.rescheduleToken}`,
    );
  }
  lines.push("", "Avasara Lab");
  return lines.join("\n");
}

function hostText(input: BookingMailInput, origin: string) {
  const when = formatWhen(input.start, input.hostTimezone);
  return [
    `${input.inviteeName} ${input.kind === "confirmed" ? "booked" : input.kind} ${input.title}.`,
    "",
    `When: ${when} (${input.hostTimezone})`,
    `Invitee timezone: ${input.inviteeTimezone}`,
    `Where: ${input.location}`,
    `Email: ${input.inviteeEmail}`,
    input.company ? `Company: ${input.company}` : "",
    input.notes ? `Notes: ${input.notes}` : "",
    "",
    `Manage event types: ${origin}/admin/scheduling`,
  ]
    .filter((line) => line !== "")
    .join("\n");
}

function mailDescription(input: BookingMailInput, origin: string) {
  return `${input.title}\n${input.location}\nCancel: ${origin}/book/cancel/${input.cancelToken}`;
}

function formatWhen(start: Date, timeZone: string) {
  return formatInZone(start, timeZone, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
