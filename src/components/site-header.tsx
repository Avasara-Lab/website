"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { ServiceIcon } from "@/components/service-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { serviceCategories } from "@/lib/services-catalog";
import { site } from "@/lib/site";

const links = [
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/#how-we-work", label: "Approach" },
];

const productLinks = [
  {
    href: "/products",
    label: "All products",
    text: "Feedback Intelligence, Opportunity Intelligence, and OrderDesk.",
  },
  {
    href: "/products/feedback-intelligence",
    label: "Feedback Intelligence",
    text: "Synthetic demo that groups reviews, tickets, and notes into themes.",
  },
  {
    href: "/register",
    label: "Opportunity Intelligence",
    text: "Register an organization and review signals, opportunities, and a simulated workflow.",
  },
  {
    href: "/orderdesk",
    label: "OrderDesk",
    text: "PO-to-ERP automation for independent US and UK wholesale distributors.",
  },
] as const;

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function servicesAreActive(pathname: string) {
  return pathname === "/services" || pathname.startsWith("/services/") || pathname === "/adobe";
}

function productsAreActive(pathname: string) {
  return (
    pathname === "/products" ||
    pathname.startsWith("/products/") ||
    pathname === "/orderdesk" ||
    pathname === "/register"
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [servicesPath, setServicesPath] = useState<string | null>(null);
  const [productsPath, setProductsPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const servicesOpen = servicesPath === pathname;
  const productsOpen = productsPath === pathname;
  const panelId = useId();
  const servicesMenuId = useId();
  const productsMenuId = useId();
  const contactHref =
    pathname === "/orderdesk" ? "/contact?help=automation&source=orderdesk" : "/contact";

  useEffect(() => {
    if (!open && !servicesOpen && !productsOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenPath(null);
      setServicesPath(null);
      setProductsPath(null);
    }
    const previous = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, servicesOpen, productsOpen]);

  function openServices() {
    setServicesPath(pathname);
    setProductsPath(null);
  }

  function openProducts() {
    setProductsPath(pathname);
    setServicesPath(null);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-navy">
          <Mark />
          <span className="text-lg font-semibold tracking-tight">{site.name}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <div
            className="relative"
            onMouseEnter={openServices}
            onMouseLeave={() => setServicesPath(null)}
          >
            <button
              type="button"
              className={`inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-navy ${servicesAreActive(pathname) ? "bg-paper" : ""}`}
              aria-expanded={servicesOpen}
              aria-controls={servicesMenuId}
              onClick={() => (servicesOpen ? setServicesPath(null) : openServices())}
            >
              Services
              <ChevronDown className="size-4" aria-hidden="true" />
            </button>
            {servicesOpen ? (
              <div
                id={servicesMenuId}
                className="panel absolute top-full left-0 grid w-[36rem] grid-cols-2 gap-1 rounded-xl p-3"
              >
                {serviceCategories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/services#${category.id}`}
                    className="rounded-lg px-3 py-2 hover:bg-paper"
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-navy">
                      <ServiceIcon id={category.id} />
                      {category.title}
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-muted">{category.outcome}</span>
                  </Link>
                ))}
                <Link
                  href="/adobe"
                  aria-current={pathname === "/adobe" ? "page" : undefined}
                  className="col-span-2 rounded-lg px-3 py-2 hover:bg-paper"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-navy">
                    Adobe Experience Cloud Services
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-muted">
                    Independent AEP, Journey Optimizer, and Customer Journey Analytics delivery.
                  </span>
                </Link>
              </div>
            ) : null}
          </div>

          <div
            className="relative"
            onMouseEnter={openProducts}
            onMouseLeave={() => setProductsPath(null)}
          >
            <button
              type="button"
              className={`inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-navy ${productsAreActive(pathname) ? "bg-paper" : ""}`}
              aria-expanded={productsOpen}
              aria-controls={productsMenuId}
              onClick={() => (productsOpen ? setProductsPath(null) : openProducts())}
            >
              Products
              <ChevronDown className="size-4" aria-hidden="true" />
            </button>
            {productsOpen ? (
              <div
                id={productsMenuId}
                className="panel absolute top-full left-0 grid w-[22rem] gap-1 rounded-xl p-3"
              >
                {productLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="rounded-lg px-3 py-2 hover:bg-paper"
                  >
                    <span className="block text-sm font-semibold text-navy">{item.label}</span>
                    <span className="mt-1 block text-xs leading-5 text-muted">{item.text}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-navy hover:bg-paper"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href={contactHref}
            className="hidden min-h-10 items-center rounded-lg bg-btn px-4 text-sm font-semibold text-on-btn hover:bg-btn-hover lg:inline-flex"
          >
            Discuss Your Project
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-lg border border-line text-navy lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>
      {open ? (
        <div id={panelId} className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-background px-5 py-4 lg:hidden">
          <p className="pt-1 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Services</p>
          <Link href="/services" className="block py-2 text-base font-semibold text-navy">
            All services
          </Link>
          {serviceCategories.map((category) => (
            <Link key={category.id} href={`/services#${category.id}`} className="flex items-center gap-2 py-2 text-sm text-muted">
              <ServiceIcon id={category.id} />
              {category.title}
            </Link>
          ))}
          <Link href="/adobe" className="block py-2 text-sm text-muted">
            Adobe Experience Cloud Services
          </Link>
          <p className="mt-3 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Products</p>
          {productLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block py-2 ${item.href === "/products" ? "text-base font-semibold text-navy" : "text-sm text-muted"}`}
            >
              {item.label}
            </Link>
          ))}
          {links.map((item) => (
            <Link key={item.href} href={item.href} className="mt-1 block py-2 text-base font-semibold text-navy">
              {item.label}
            </Link>
          ))}
          <Link href={contactHref} className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-btn px-4 text-sm font-semibold text-on-btn">
            Discuss Your Project
          </Link>
        </div>
      ) : null}
    </header>
  );
}

function Mark() {
  return (
    <span className="grid size-8 place-items-center rounded-md bg-btn" aria-hidden="true">
      <span className="block size-2.5 rounded-[2px] bg-cyan" />
    </span>
  );
}
