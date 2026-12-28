"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/studio#projects", label: "Projects" },
  { href: "/studio#how-we-build", label: "How We Build" },
  { href: "/notes", label: "Lab Notes" },
];

export function StudioHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenPath(null);
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/studio" className="flex min-w-0 items-center gap-2.5 text-navy">
          <Mark />
          <span className="truncate text-lg font-semibold tracking-tight">Avasara Lab Studio</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Studio">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-navy hover:bg-paper"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/"
            className="hidden min-h-10 items-center rounded-lg px-3 text-sm font-medium text-muted hover:text-navy lg:inline-flex"
          >
            Main site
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
        <div id={panelId} className="border-t border-line bg-background px-5 py-4 lg:hidden">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className="block py-2 text-base font-semibold text-navy">
              {item.label}
            </Link>
          ))}
          <Link href="/" className="mt-2 block py-2 text-base font-medium text-muted">
            Back to main site
          </Link>
        </div>
      ) : null}
    </header>
  );
}

function Mark() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-md bg-btn" aria-hidden="true">
      <span className="block size-2.5 rounded-[2px] bg-cyan" />
    </span>
  );
}
