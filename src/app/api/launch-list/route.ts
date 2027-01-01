import { handleLaunchListRequest } from "@/lib/launch-list-handler";
import { launchListSubject, launchListText } from "@/lib/launch-list";
import { createResendSender, enquiryCcEmail, readMailConfig } from "@/lib/mailer";
import { createMemoryRateLimiter } from "@/lib/rate-limit";

/**
 * Process-local limit of 8 submissions per 15 minutes.
 * Swap this for a shared RateLimiter before relying on it across instances.
 */
const limiter = createMemoryRateLimiter({
  limit: 8,
  windowMs: 15 * 60 * 1000,
});

export async function POST(request: Request) {
  const config = readMailConfig();
  const sender = config ? createResendSender(config) : null;
  return handleLaunchListRequest(request, {
    mailer:
      sender && config
        ? {
            async send(email, submittedAt) {
              const cc = enquiryCcEmail(process.env, config.to);
              return sender.send({
                to: config.to,
                cc: cc ?? undefined,
                replyTo: email,
                subject: launchListSubject(),
                text: launchListText(email, submittedAt),
              });
            },
          }
        : null,
    limiter,
    allowUnconfigured: process.env.NODE_ENV !== "production",
  });
}
