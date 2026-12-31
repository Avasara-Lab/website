import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";

export type BlogPost = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  date: string;
  ctaHref: string;
  ctaLabel: string;
  contactHref: string;
  readingMinutes: number;
  html: string;
  markdown: string;
};

const blogDir = path.join(process.cwd(), "content/blog");

const ctaBySlug: Record<string, { href: string; label: string; help?: string }> = {
  "hidden-cost-manual-po-entry-erp": {
    href: "/orderdesk",
    label: "See OrderDesk",
  },
  "ajo-offer-decisioning-implementation-checklist": {
    href: "/adobe",
    label: "See Adobe Experience Cloud services",
    help: "adobe",
  },
};

marked.setOptions({ gfm: true, breaks: false });

export function listBlogPosts(): BlogPost[] {
  return readdirSync(blogDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => readBlogFile(path.join(blogDir, file)))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function blogPostBySlug(slug: string): BlogPost | undefined {
  return listBlogPosts().find((post) => post.slug === slug);
}

export function formatBlogDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function readBlogFile(filePath: string): BlogPost {
  const raw = readFileSync(filePath, "utf8");
  const { data, body } = parseFrontmatter(raw);
  const slug = required(data.slug, "slug", filePath);
  const title = headingTitle(body) ?? required(data.seo_title, "seo_title", filePath);
  const seoTitle = required(data.seo_title, "seo_title", filePath);
  const description = required(data.meta_description, "meta_description", filePath);
  const date = required(data.date, "date", filePath);
  const cta = ctaBySlug[slug];
  if (!cta) {
    throw new Error(`No CTA mapping for blog slug ${slug}`);
  }
  const markdown = stripLeadingHeading(body);
  const html = marked.parse(markdown, { async: false }) as string;
  const contact = new URLSearchParams();
  if (cta.help) contact.set("help", cta.help);
  contact.set("source", `blog-${slug}`);
  return {
    slug,
    title,
    seoTitle,
    description,
    date,
    ctaHref: cta.href,
    ctaLabel: cta.label,
    contactHref: `/contact?${contact.toString()}`,
    readingMinutes: readingMinutes(markdown),
    html,
    markdown,
  };
}

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  if (!raw.startsWith("---\n")) {
    throw new Error("Blog markdown must start with frontmatter.");
  }
  const end = raw.indexOf("\n---\n", 4);
  if (end === -1) throw new Error("Blog markdown frontmatter is not closed.");
  const block = raw.slice(4, end);
  const data: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!match) continue;
    data[match[1]] = unquote(match[2].trim());
  }
  return { data, body: raw.slice(end + 5).trim() };
}

function unquote(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function required(value: string | undefined, key: string, filePath: string): string {
  if (!value) throw new Error(`Missing ${key} in ${filePath}`);
  return value;
}

function headingTitle(body: string): string | null {
  const match = body.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : null;
}

function stripLeadingHeading(body: string): string {
  return body.replace(/^#\s+.+\n+/, "");
}

function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`[\]()!-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
