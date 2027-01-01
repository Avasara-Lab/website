import type { Metadata } from "next";
import { resolveSiteUrl } from "./site-url";

export const site = {
  name: "Avasara Lab",
  tagline: "Turn business signals into automation opportunities.",
  description:
    "Avasara Lab builds practical AI, automation, and software for a defined business problem, without publishing customer results it cannot substantiate.",
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  addressLine: "No. 39/7-1, 7th Main, Indiranagar, Bengaluru 560038, India",
  postalAddress: {
    streetAddress: "No. 39/7-1, 7th Main, Indiranagar",
    addressLocality: "Bengaluru",
    postalCode: "560038",
    addressCountry: "IN",
  },
} as const;

export const nav = [
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  robots,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  robots?: Metadata["robots"];
}): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} · ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots,
    openGraph: {
      title: socialTitle,
      description,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}
