import { OrderDeskLanding } from "@/components/orderdesk/landing";
import { orderdesk } from "@/lib/orderdesk";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: orderdesk.title,
  description: orderdesk.description,
  path: orderdesk.path,
  absoluteTitle: true,
});

const offerJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: orderdesk.name,
  description: orderdesk.description,
  url: new URL(orderdesk.path, site.url).toString(),
  provider: {
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: orderdesk.contactEmail,
  },
  areaServed: ["US", "GB"],
  offers: {
    "@type": "Offer",
    price: "1500",
    priceCurrency: "USD",
    description: "10-day PO-to-ERP pilot. $750 upfront and $750 at day-10 handoff.",
  },
};

export default function OrderDeskPage() {
  return (
    <>
      <OrderDeskLanding />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offerJsonLd) }}
      />
    </>
  );
}
