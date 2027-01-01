import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { Eyebrow, Section } from "@/components/section";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Avasara Lab is an early-stage AI and technology company building OrderDesk, with Adobe Experience Cloud services. The postal address is in Bengaluru, India.",
  path: "/about",
});

const beliefs = [
  { title: "A signal before a platform", text: "We start from tickets, handoffs, documents, or a metric someone already argues about." },
  { title: "A person keeps the judgment", text: "Agents and models take the repeatable step. Money, customers, and exceptions stay reviewable." },
  { title: "A result you can check", text: "Every engagement names how the team will know whether the change helped." },
];

const offers = [
  {
    title: "OrderDesk",
    href: "/orderdesk",
    text: "A fixed-scope path for independent wholesale distributors that still key emailed purchase orders into an ERP.",
  },
  {
    title: "Adobe Experience Cloud services",
    href: "/adobe",
    text: "Independent delivery for Adobe Experience Platform, Journey Optimizer, and Customer Journey Analytics. Avasara Lab is not an Adobe partner.",
  },
  {
    title: "AI and software engagements",
    href: "/services",
    text: "Scoped automation, applications, and analysis for a defined business job. The site does not publish customer results.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Section className="border-b border-line">
        <Eyebrow>About</Eyebrow>
        <h1 className="max-w-3xl text-4xl font-medium text-navy sm:text-6xl">{site.tagline}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
          Avasara Lab is an early-stage AI and technology company. It builds OrderDesk and offers
          Adobe Experience Cloud services, alongside scoped AI and software work for US and global
          B2B teams.
        </p>
      </Section>
      <Section tone="paper">
        <div className="grid gap-4 md:grid-cols-3">
          {beliefs.map((item) => (
            <article key={item.title} className="panel rounded-xl p-6">
              <h2 className="font-display text-3xl text-navy">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{item.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {offers.map((item) => (
            <article key={item.title} className="panel rounded-xl p-6">
              <h2 className="text-xl font-semibold text-navy">
                <Link href={item.href} className="hover:underline">
                  {item.title}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">{item.text}</p>
            </article>
          ))}
        </div>
        <p className="mt-10 max-w-3xl text-base leading-7 text-ink">
          Opportunity Intelligence is the application that connects a business signal to a recommended change and an approved workflow. Feedback Intelligence is still the synthetic reading demo. A scoped service engagement remains the path for work the application does not cover, and neither surface publishes customer results.
        </p>
      </Section>
      <Section>
        <Eyebrow>Contact</Eyebrow>
        <h2 className="text-3xl font-semibold text-navy">Postal address</h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-ink">
          {site.name} · {site.addressLine}
        </p>
        <p className="mt-3 text-sm leading-6 text-muted">
          Project enquiries go through the{" "}
          <Link href="/contact" className="font-semibold text-navy hover:underline">
            contact form
          </Link>
          .
        </p>
      </Section>
      <CtaBand />
    </>
  );
}
