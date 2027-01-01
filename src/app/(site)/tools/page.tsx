import Link from "next/link";
import { Eyebrow, Section } from "@/components/section";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Free PO and AEP Tools | Avasara Lab",
  description:
    "Free browser tools from Avasara Lab: estimate manual PO entry cost for wholesale distributors, and check an AEP XDM schema. No account and no sign-up.",
  path: "/tools",
  absoluteTitle: true,
});

const tools = [
  {
    href: "/tools/po-cost-calculator",
    title: "Manual PO entry cost calculator",
    text: "Estimate the monthly and annual cost of keying emailed PDF and Excel purchase orders, including rework.",
  },
  {
    href: "/tools/aep-xdm-linter",
    title: "AEP XDM schema checker",
    text: "Paste an Experience Platform schema and review identity, required fields, and structure checks in your browser.",
  },
] as const;

export default function ToolsIndexPage() {
  return (
    <Section>
      <Eyebrow>Tools</Eyebrow>
      <h1 className="max-w-3xl text-4xl font-semibold text-navy sm:text-5xl">Free tools that stay in your browser.</h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
        Two small calculators and checkers. No account, no email gate, and no upload. Replace the examples with your own numbers or schema.
      </p>
      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {tools.map((tool) => (
          <li key={tool.href}>
            <Link href={tool.href} className="panel panel-hover block rounded-xl p-6">
              <h2 className="text-2xl font-semibold text-navy">{tool.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{tool.text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
