import { PoCostCalculator } from "@/components/tools/po-cost-calculator";
import { Eyebrow, Section } from "@/components/section";
import { pageMetadata, site } from "@/lib/site";

const title = "Manual PO Entry Cost Calculator | Avasara Lab";
const description =
  "Estimate monthly and annual cost of keying emailed PDF and Excel purchase orders, including rework, and compare it with the OrderDesk pilot.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/tools/po-cost-calculator",
  absoluteTitle: true,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Manual PO entry cost calculator",
  description,
  url: new URL("/tools/po-cost-calculator", site.url).toString(),
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function PoCostCalculatorPage() {
  return (
    <Section>
      <Eyebrow>Tools</Eyebrow>
      <h1 className="max-w-3xl text-4xl font-semibold text-navy sm:text-5xl">Manual PO entry cost calculator</h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
        Estimate keying cost, rework cost, and hours for emailed purchase orders. Figures are USD and are an estimate.
      </p>
      <div className="mt-10">
        <PoCostCalculator />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </Section>
  );
}
