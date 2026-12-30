import { ButtonLink } from "@/components/button-link";
import { Eyebrow, Section, StatusNote } from "@/components/section";
import {
  adobe,
  adobeAudiences,
  adobeCapabilities,
  adobeEngagements,
  adobeFaqs,
  adobeNetworkCapabilities,
  adobeReasons,
  adobeSteps,
} from "@/lib/adobe";

function AdobeCtas({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <ButtonLink href={adobe.enquiryHref} variant={inverse ? "inverse" : "primary"} arrow>
        {adobe.enquiryCtaLabel}
      </ButtonLink>
      <ButtonLink href={adobe.enquiryHref} variant={inverse ? "ghost" : "secondary"}>
        {adobe.requirementCtaLabel}
      </ButtonLink>
    </div>
  );
}

export function AdobeLanding() {
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl items-start gap-10 px-5 py-14 md:px-8 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-7">
            <Eyebrow>Adobe Experience Cloud services</Eyebrow>
            <h1 className="max-w-3xl text-4xl leading-[1.08] font-semibold text-navy sm:text-5xl lg:text-[3.15rem]">
              Adobe Experience Platform delivery for agencies, staffing firms, and enterprises.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted">
              Avasara Lab provides independent Adobe Experience Cloud capacity: contract specialists,
              dedicated remote AEP and AJO engineers, white-label delivery, and fixed-scope projects.
              {` ${adobe.credentials}`}
            </p>
            <div className="mt-8">
              <AdobeCtas />
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              Discovery calls start from the enquiry form. You can also email {adobe.contactEmail} with
              the subject “Adobe services enquiry”.
            </p>
          </div>
          <aside className="panel rounded-xl p-6 lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-cyan uppercase">Fixed-scope entry</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight text-navy">from $3,500</p>
            <p className="mt-2 text-sm leading-6 text-muted">AEP / AJO / CJA Health Check · 1–2 weeks</p>
            <ul className="mt-5 space-y-2 text-sm leading-6 text-ink">
              <li>Journey Build Sprint · 2 weeks</li>
              <li>Contract specialists and monthly dedicated engineers</li>
              <li>White-label capacity for agencies and consultancies</li>
            </ul>
            <p className="mt-5 text-xs leading-5 text-muted">
              This page publishes the offer, the process, and the starting price for the health check.
              Client names, logos, testimonials, and measured results stay unpublished.
            </p>
          </aside>
        </div>
      </section>

      <section className="border-b border-line bg-paper">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-2 px-5 py-5 md:px-8">
          {adobeAudiences.map((item) => (
            <span key={item} className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-navy">
              {item}
            </span>
          ))}
        </div>
      </section>

      <Section>
        <Eyebrow>Core capabilities</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Platform, journeys, analytics, collection, and the systems around them.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
          These are the strengths we lead with. Adobe Experience Manager and Adobe Target are available
          through our specialist network on request.
        </p>
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {adobeCapabilities.map((capability) => (
            <li key={capability.title} className="panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-navy">{capability.title}</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
                {capability.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <StatusNote>
            {adobeNetworkCapabilities.join(" and ")} are available through our specialist network on
            request.
          </StatusNote>
        </div>
      </Section>

      <Section tone="paper" id="engagements">
        <Eyebrow>Engagement models</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Contract, dedicated, white-label, fixed-scope, or retainer.
        </h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {adobeEngagements.map((item) => (
            <li
              key={item.id}
              className={`rounded-xl p-6 ${item.id === "fixed" ? "border border-navy bg-inverse text-on-inverse" : "panel"}`}
            >
              <h3 className={`text-xl font-semibold ${item.id === "fixed" ? "text-on-inverse" : "text-navy"}`}>
                {item.title}
              </h3>
              <p className={`mt-3 text-sm leading-6 ${item.id === "fixed" ? "text-on-inverse/80" : "text-muted"}`}>
                {item.text}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <Eyebrow>Why Avasara Lab</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Specialist Adobe delivery, scoped to the requirement.
        </h2>
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {adobeReasons.map((item) => (
            <li key={item.title} className="panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-navy">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="paper">
        <Eyebrow>How we work</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Discovery call through weekly reporting.
        </h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {adobeSteps.map((step, index) => (
            <li key={step.title} className="panel rounded-xl p-5">
              <p className="font-mono text-xs text-cyan">0{index + 1}</p>
              <h3 className="mt-3 text-lg font-semibold text-navy">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <Eyebrow>Questions</Eyebrow>
        <h2 className="max-w-3xl text-3xl font-semibold text-navy sm:text-4xl">
          Straight answers before a discovery call.
        </h2>
        <dl className="mt-10 grid gap-4">
          {adobeFaqs.map((item) => (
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
              Tell us the Adobe requirement.
            </h2>
            <p className="mt-4 text-base leading-7 text-on-inverse/80">
              Book a discovery call or send the requirement. We reply from the Avasara Lab inbox after
              the enquiry is accepted.
            </p>
          </div>
          <AdobeCtas inverse />
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <p className="mx-auto w-full max-w-6xl px-5 py-6 text-xs leading-5 text-muted md:px-8">
          {adobe.disclaimer}
        </p>
      </section>
    </>
  );
}
