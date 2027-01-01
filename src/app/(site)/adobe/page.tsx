import { AdobeLanding } from "@/components/adobe/landing";
import { adobe } from "@/lib/adobe";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: adobe.title,
  description: adobe.description,
  path: adobe.path,
  absoluteTitle: true,
});

const offerJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: adobe.name,
  description: adobe.description,
  url: new URL(adobe.path, site.url).toString(),
  provider: {
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: adobe.contactEmail,
  },
  areaServed: ["US", "GB", "EU", "AE", "IN"],
  offers: {
    "@type": "Offer",
    price: "3500",
    priceCurrency: "USD",
    description: "AEP / AJO / CJA Health Check, 1–2 weeks, from $3,500.",
  },
};

export default function AdobePage() {
  return (
    <>
      <AdobeLanding />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offerJsonLd) }}
      />
    </>
  );
}
