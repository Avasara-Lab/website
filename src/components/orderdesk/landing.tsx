import { ButtonLink } from "@/components/button-link";
import { Eyebrow, Section, StatusNote } from "@/components/section";
import { orderdesk, orderdeskTiers } from "@/lib/orderdesk";

const audiences = [
  "Plumbing",
  "Electrical",
  "HVAC",
  "Industrial / MRO",
  "Facility supply",
];

const problems = [
  {
    title: "The morning copy-paste",
    text: "Inside sales spends 2–4 hours copying line items from contractor PDFs, Excel attachments, and free-text emails into Eclipse, Prophet 21, NetSuite, or QuickBooks.",
  },
  {
    title: "Industry cost of manual entry",
    text: "An APQC benchmark puts manual order entry at $5–$15 per order once labor, SKU typos, and wrong-part returns are counted. That figure is published industry context. Avasara Lab does not publish customer results on this page.",
  },
  {
    title: "Enterprise tools, wrong buyer",
    text: "Tools such as Esker and Conexiom typically run $15,000–$50,000 a year and 3–6 month IT projects. They are built for large chains, not a 15–150 person independent supply house.",
  },
];

const steps = [
  {
    when: "Day 1–2",
    title: "Audit and sample pack",
    text: "You send 50 anonymized historical POs or RFQs from your top 5–10 repeat contractors, plus a SKU catalog export.",
  },
  {
    when: "Day 3–7",
    title: "Build and SKU mapping",
    text: "We configure OrderDesk on your order formats, train part-number matching, and set up a 1-click human exception queue.",
  },
  {
    when: "Day 8–10",
    title: "Live handoff and proof",
    text: "Your team reviews incoming orders in the queue and exports clean CSV, QuickBooks, or ERP-ready orders.",
  },
];

const fit = [
  "Works alongside QuickBooks, NetSuite, Eclipse, Prophet 21, Infor, and CSV workflows.",
  "Human-in-the-loop by design: ambiguous SKUs, price mismatches, and missing quantities are flagged before they reach the ERP.",
  "Founder-led delivery: live in 10 days, not 10 weeks.",
  "Built for independent US and UK wholesale distributors with 15–150 staff.",
];

const faqs = [
  {
    q: "Who is this for?",
    a: "Independent plumbing, electrical, HVAC, industrial/MRO, and facility-supply distributors in the US and UK, typically 15–150 staff. Starter is the downsell for a smaller single-branch house.",
  },
  {
    q: "Do we replace the ERP?",
    a: "No. OrderDesk reads the orders inbox and produces ERP-ready output. The pilot exports CSV or QuickBooks-ready files. Growth adds a direct API or webhook sync.",
  },
  {
    q: "How does payment work?",
    a: "Payment is arranged manually when the work starts. The 10-day pilot is $750 upfront and $750 at the day-10 handoff. If the 50-PO test batch is not extracted and mapped accurately, and weekly hours saved are not clear by day 10, you do not pay the remaining $750.",
  },
  {
    q: "When can we talk?",
    a: "Demos are scheduled around the client. The team is available 24/7. Book a 15-minute demo or email jaivin@avasaralab.com.",
  },
];

function OrderDeskCtas({
  inverse = false,
}: {
  inverse?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <ButtonLink href={orderdesk.demoCtaHref} variant={inverse ? "inverse" : "primary"} arrow>
        {orderdesk.demoCtaLabel}
      </ButtonLink>
      <ButtonLink href={orderdesk.emailCtaHref} variant={inverse ? "ghost" : "secondary"}>
        {orderdesk.emailCtaLabel}
      </ButtonLink>
    </div>
  );
}

export function OrderDeskLanding() {
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl items-start gap-10 px-5 py-14 md:px-8 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-7">
            <Eyebrow>Avasara OrderDesk · US and UK wholesale</Eyebrow>
            <h1 className="max-w-3xl text-4xl leading-[1.08] font-semibold text-navy sm:text-5xl lg:text-[3.15rem]">
              Stop re-keying emailed contractor POs into your ERP.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted">
              Built for independent plumbing, electrical, HVAC, industrial/MRO, and facility-supply
              distributors. We automate your <span className="font-medium text-ink">orders@</span> inbox
              in 10 days for $1,500 fixed — no $25,000 enterprise contract, no ERP rip-and-replace.
            </p>
            <div className="mt-8">
              <OrderDeskCtas />
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              Book a 15-minute demo on Calendly. Payment is arranged manually when the work starts.
            </p>
          </div>
          <aside className="panel rounded-xl p-6 lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-cyan uppercase">10-day pilot</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-navy">$1,500</p>
            <p className="mt-2 text-sm leading-6 text-muted">$750 upfront · $750 at day-10 handoff</p>
            <ul className="mt-5 space-y-2 text-sm leading-6 text-ink">
              <li>50-PO accuracy guarantee</li>
              <li>Human exception queue before ERP write</li>
              <li>CSV / QuickBooks / ERP-ready export</li>
            </ul>
            <p className="mt-5 text-xs leading-5 text-muted">
              This page publishes the offer, the process, and the prices. Customer logos, testimonials, and measured results stay unpublished until they can be substantiated.
            </p>
          </aside>
        </div>
      </section>

      <section className="border-b border-line bg-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-2 px-5 py-5 md:px-8">
          {audiences.map((item) => (
            <span key={item} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-navy">
              {item}
            </span>
          ))}
          <span className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-navy">
            15–150 staff
          </span>
        </div>
      </section>

      <Section>
        <Eyebrow>The problem you already know</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Contractor POs still land as messy files, then someone retypes them.
        </h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {problems.map((item) => (
            <li key={item.title} className="panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-navy">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="paper">
        <Eyebrow>How the 10-day pilot works</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Sample pack, mapping, then a live handoff.
        </h2>
        <ol className="mt-10 grid gap-4 lg:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.when} className="panel rounded-xl p-6">
              <p className="font-mono text-xs text-cyan">0{index + 1} · {step.when}</p>
              <h3 className="mt-3 text-xl font-semibold text-navy">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <StatusNote>
            Risk reversal: pay $750 upfront to start. If OrderDesk does not accurately extract and map
            your 50-PO test batch and show clear weekly hours saved by day 10, you do not pay the remaining $750.
          </StatusNote>
        </div>
      </Section>

      <Section id="pricing">
        <Eyebrow>Pricing</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Fixed packages. Payment is arranged when the work starts.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          After the pilot, keep OrderDesk on managed SaaS from $750/month. Cancel anytime with 30 days&apos; notice.
        </p>
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {orderdeskTiers.map((tier) => (
            <li
              key={tier.id}
              className={`rounded-xl p-6 ${tier.featured ? "border border-navy bg-inverse text-on-inverse" : "panel"}`}
            >
              <p className={`text-xs font-semibold tracking-[0.14em] uppercase ${tier.featured ? "text-on-inverse/70" : "text-cyan"}`}>
                {tier.featured ? "Primary entry" : tier.id === "starter" ? "Downsell" : "After the pilot"}
              </p>
              <h3 className={`mt-3 text-2xl font-semibold ${tier.featured ? "text-on-inverse" : "text-navy"}`}>
                {tier.name}
              </h3>
              <p className={`mt-3 text-3xl font-semibold tracking-tight ${tier.featured ? "text-on-inverse" : "text-navy"}`}>
                {tier.price}
                <span className={`ml-1 text-base font-medium ${tier.featured ? "text-on-inverse/70" : "text-muted"}`}>
                  {tier.cadence === "one-time" ? "" : tier.cadence}
                </span>
              </p>
              <p className={`mt-2 text-sm leading-6 ${tier.featured ? "text-on-inverse/80" : "text-muted"}`}>
                {tier.billing}. {tier.summary}
              </p>
              <ul className={`mt-5 space-y-2 text-sm leading-6 ${tier.featured ? "text-on-inverse/90" : "text-ink"}`}>
                {tier.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="paper">
        <Eyebrow>Built for independent distributors</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Keep the ERP. Put a person on the exceptions.
        </h2>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {fit.map((item) => (
            <li key={item} className="panel rounded-xl px-5 py-4 text-sm leading-6 text-ink">
              {item}
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <Eyebrow>Questions</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">Straight answers before a demo.</h2>
        <dl className="mt-10 grid gap-4">
          {faqs.map((item) => (
            <div key={item.q} className="panel rounded-xl p-6">
              <dt className="text-lg font-semibold text-navy">{item.q}</dt>
              <dd className="mt-2 text-sm leading-6 text-muted">{item.a}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="bg-inverse text-on-inverse">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-20 md:flex-row md:items-end md:justify-between md:px-8 md:py-24">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              See OrderDesk on your PO formats.
            </h2>
            <p className="mt-4 text-base leading-7 text-on-inverse/80">
              Book a 15-minute demo, or email {orderdesk.contactEmail}. We schedule around the client and are available 24/7.
            </p>
          </div>
          <OrderDeskCtas inverse />
        </div>
      </section>
    </>
  );
}
