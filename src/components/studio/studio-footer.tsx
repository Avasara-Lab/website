import Link from "next/link";
import { site } from "@/lib/site";

export function StudioFooter() {
  return (
    <footer className="bg-inverse text-on-inverse">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-6">
          <p className="font-studio text-3xl tracking-tight text-on-inverse">Avasara Lab Studio</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-on-inverse/75">
            A solo-founder product lab. Tools, software, agents, and bots move from research to live
            products under one roof.
          </p>
          <p className="mt-3 text-xs leading-5 text-on-inverse/60">
            {site.name} · {site.addressLine}
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="text-xs font-semibold tracking-[0.14em] text-on-inverse/60 uppercase">Studio</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="text-on-inverse/80 hover:text-on-inverse" href="/studio#projects">Projects</Link></li>
            <li><Link className="text-on-inverse/80 hover:text-on-inverse" href="/studio#how-we-build">How We Build</Link></li>
            <li><Link className="text-on-inverse/80 hover:text-on-inverse" href="/notes">Lab Notes</Link></li>
            <li><Link className="text-on-inverse/80 hover:text-on-inverse" href="/studio#launch-list">Launch list</Link></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="text-xs font-semibold tracking-[0.14em] text-on-inverse/60 uppercase">Main site</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="text-on-inverse/80 hover:text-on-inverse" href="/">Back to Avasara Lab</Link></li>
            <li><Link className="text-on-inverse/80 hover:text-on-inverse" href="/contact">Contact</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-on-inverse/10">
        <p className="mx-auto w-full max-w-6xl px-5 py-5 text-xs text-on-inverse/55 md:px-8">
          Avasara Lab does not publish client metrics, testimonials, or user counts it cannot substantiate.
        </p>
      </div>
    </footer>
  );
}
