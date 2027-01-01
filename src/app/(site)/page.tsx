import { MarketingHome } from "@/components/marketing/home-page";
import { OpportunityLanding } from "@/components/opportunity-landing";
import { marketingSiteIsVisible } from "@/lib/marketing-mode";
import { opportunity } from "@/lib/opportunity";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  if (await marketingSiteIsVisible()) {
    return pageMetadata({
      title: "Avasara Lab | AI Automation for Distributors & Adobe Cloud",
      description:
        "Avasara Lab builds AI order-to-ERP automation for wholesale distributors (OrderDesk) and delivers independent Adobe AEP, AJO, and CJA consulting.",
      path: "/",
      absoluteTitle: true,
    });
  }
  return pageMetadata({
    title: opportunity.title,
    description: opportunity.description,
    path: "/",
  });
}

export default async function HomePage() {
  if (await marketingSiteIsVisible()) return <MarketingHome />;
  return <OpportunityLanding />;
}
