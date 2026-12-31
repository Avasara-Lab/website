export const blogContactSources = [
  "blog-hidden-cost-manual-po-entry-erp",
  "blog-ajo-offer-decisioning-implementation-checklist",
] as const;

export function isBlogContactSource(value: string): boolean {
  return (blogContactSources as readonly string[]).includes(value);
}

export function blogContactHref(slug: string, help?: string): string {
  const params = new URLSearchParams();
  if (help) params.set("help", help);
  params.set("source", `blog-${slug}`);
  return `/contact?${params.toString()}`;
}
