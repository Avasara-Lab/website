"use client";

import { usePathname } from "next/navigation";
import { ProductSiteFooter } from "@/components/product-site-footer";
import { ProductSiteHeader } from "@/components/product-site-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StudioFooter } from "@/components/studio/studio-footer";
import { StudioHeader } from "@/components/studio/studio-header";

function isStudioPath(pathname: string) {
  return pathname === "/studio" || pathname.startsWith("/notes");
}

function usesMarketingChrome(pathname: string, showMarketing: boolean) {
  return (
    showMarketing ||
    pathname === "/company" ||
    pathname === "/orderdesk" ||
    pathname === "/adobe" ||
    pathname === "/blog" ||
    pathname.startsWith("/blog/") ||
    pathname === "/tools" ||
    pathname.startsWith("/tools/")
  );
}

export function SiteHeaderSwitch({ showMarketing }: { showMarketing: boolean }) {
  const pathname = usePathname();
  if (pathname.startsWith("/app")) return null;
  if (isStudioPath(pathname)) return <StudioHeader />;
  if (usesMarketingChrome(pathname, showMarketing)) return <SiteHeader />;
  return <ProductSiteHeader />;
}

export function SiteFooterSwitch({ showMarketing }: { showMarketing: boolean }) {
  const pathname = usePathname();
  if (pathname.startsWith("/app")) return null;
  if (isStudioPath(pathname)) return <StudioFooter />;
  if (usesMarketingChrome(pathname, showMarketing)) return <SiteFooter />;
  return <ProductSiteFooter />;
}
