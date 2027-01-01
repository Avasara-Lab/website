import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/login",
        "/register",
        "/admin",
        "/admin/",
        "/app",
        "/app/",
        "/invite",
        "/book/cancel",
        "/book/reschedule",
        "/vela",
        "/vela/",
      ],
    },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
