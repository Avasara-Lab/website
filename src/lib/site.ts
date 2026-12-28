import type { Metadata } from "next";
import { resolveSiteUrl } from "./site-url";

export const site = {
  name: "Avasara Lab",
  tagline: "From research to live products.",
  description:
    "Avasara Lab is an AI-native product lab. A solo founder and AI agents research, build, market, and ship focused tools, software, agents, and bots under one roof.",
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
} as const;

export const nav = [
  { href: "/projects", label: "Projects" },
  { href: "/#how-we-build", label: "How We Build" },
  { href: "/notes", label: "Lab Notes" },
  { href: "/login", label: "App Login" },
] as const;

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} · ${site.name}`,
      description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${site.name}`,
      description,
    },
  };
}
