import { XdmLinter } from "@/components/tools/xdm-linter";
import { Eyebrow, Section } from "@/components/section";
import { pageMetadata, site } from "@/lib/site";

const title = "AEP XDM Schema Checker | Avasara Lab";
const description =
  "Paste an Adobe Experience Platform XDM schema and check identity, required fields, and common structure issues in your browser. Nothing is uploaded.";

export const metadata = pageMetadata({
  title,
  description,
  path: "/tools/aep-xdm-linter",
  absoluteTitle: true,
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "AEP XDM schema checker",
  description,
  url: new URL("/tools/aep-xdm-linter", site.url).toString(),
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function XdmLinterPage() {
  return (
    <Section>
      <Eyebrow>Tools</Eyebrow>
      <h1 className="max-w-3xl text-4xl font-semibold text-navy sm:text-5xl">AEP XDM schema checker</h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
        Check a pasted schema for missing identifiers, identity problems, and a few structure heuristics. Results stay on this page.
      </p>
      <div className="mt-10">
        <XdmLinter />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </Section>
  );
}
