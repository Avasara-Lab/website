type ToolEvent = "tool_used" | "tool_cta_click";

export function trackToolEvent(event: ToolEvent, toolName: string) {
  const gtag = (globalThis as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return;
  gtag("event", event, { tool_name: toolName });
}
