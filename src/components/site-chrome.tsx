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

export function SiteHeaderSwitch({ showMarketing }: { showMarketing: boolean }) {
  const pathname = usePathname();
  if (pathname.startsWith("/app")) return null;
  if (isStudioPath(pathname)) return <StudioHeader />;
  if (showMarketing || pathname === "/company") return <SiteHeader />;
  return <ProductSiteHeader />;
}

export function SiteFooterSwitch({ showMarketing }: { showMarketing: boolean }) {
  const pathname = usePathname();
  if (pathname.startsWith("/app")) return null;
  if (isStudioPath(pathname)) return <StudioFooter />;
  if (showMarketing || pathname === "/company") return <SiteFooter />;
  return <ProductSiteFooter />;
}
