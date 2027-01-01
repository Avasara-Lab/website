import type { MetadataRoute } from "next";
import { listBlogPosts } from "@/lib/blog";
import { marketingSiteIsVisible } from "@/lib/marketing-mode";
import { servicePages } from "@/lib/services-catalog";
import { site } from "@/lib/site";

const marketingPaths = [
  "/",
  "/studio",
  "/notes",
  "/notes/introducing-the-studio",
  "/services",
  ...servicePages.map((page) => `/services/${page.slug}`),
  "/products",
  "/products/feedback-intelligence",
  "/orderdesk",
  "/adobe",
  "/blog",
  ...listBlogPosts().map((post) => `/blog/${post.slug}`),
  "/tools",
  "/tools/po-cost-calculator",
  "/tools/aep-xdm-linter",
  "/about",
  "/book",
  "/book/orderdesk-demo",
  "/book/adobe-intro",
  "/contact",
  "/how-it-works",
  "/features",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const marketing = await marketingSiteIsVisible();
  const paths = marketing
    ? marketingPaths
    : [
        "/",
        "/studio",
        "/notes",
        "/notes/introducing-the-studio",
        "/orderdesk",
        "/adobe",
        "/blog",
        "/book",
        "/book/orderdesk-demo",
        "/book/adobe-intro",
        ...listBlogPosts().map((post) => `/blog/${post.slug}`),
        "/tools",
        "/tools/po-cost-calculator",
        "/tools/aep-xdm-linter",
        "/about",
        "/contact",
      ];
  return paths.map((path) => ({
    url: new URL(path, site.url).toString(),
    lastModified:
      path === "/about"
        ? "2027-01-01"
        : path === "/blog" || path.startsWith("/blog/")
        ? "2026-12-31"
        : path === "/tools" || path.startsWith("/tools/")
          ? "2027-01-01"
          : path === "/adobe"
            ? "2026-12-30"
          : marketing
            ? "2026-12-29"
            : path === "/orderdesk"
              ? "2026-12-29"
              : "2026-11-06",
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path === "/orderdesk" || path === "/adobe" || path === "/blog" ? 0.8 : 0.7,
  }));
}
