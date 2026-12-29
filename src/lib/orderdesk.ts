/**
 * Public OrderDesk offer. Swap `demoCtaHref` when a Calendly (or other)
 * booking URL is ready. Every primary CTA on /orderdesk reads this constant.
 */
export const orderdesk = {
  name: "Avasara OrderDesk",
  path: "/orderdesk",
  contactEmail: "jaivin@avasaralab.com",
  ccEmail: "theraqeshsuthar@gmail.com",
  demoCtaHref:
    "mailto:jaivin@avasaralab.com?cc=theraqeshsuthar@gmail.com&subject=OrderDesk%20demo",
  demoCtaLabel: "Book a 15-min demo",
  emailCtaHref: "mailto:jaivin@avasaralab.com",
  emailCtaLabel: "Email jaivin@avasaralab.com",
  title: "Stop re-keying emailed contractor POs into your ERP",
  description:
    "Avasara OrderDesk is a fixed-price 10-day PO-to-ERP automation sprint for independent US and UK wholesale distributors. Pilot from $1,500, with a 50-PO accuracy guarantee.",
} as const;

export const orderdeskTiers = [
  {
    id: "starter",
    name: "Starter Single-Inbox Pilot",
    price: "$950",
    cadence: "one-time",
    billing: "100% upfront or 50/50",
    summary: "For a 10–25 person single-branch supply house.",
    featured: false,
    includes: [
      "1 shared inbox",
      "Top 3 customer PO formats",
      "SKU matching and exception queue",
      "ERP-ready CSV export",
      "7-day delivery",
    ],
  },
  {
    id: "pilot",
    name: "10-Day PO-to-ERP Pilot",
    price: "$1,500",
    cadence: "one-time",
    billing: "$750 upfront / $750 at day-10 handoff",
    summary: "Primary entry for a 20–150 person independent distributor.",
    featured: true,
    includes: [
      "1 shared inbox",
      "Top 5–10 customer PO/RFQ formats (PDF, email, Excel)",
      "Catalog SKU mapping",
      "Human exception review",
      "ERP-ready CSV / QuickBooks export",
      "50-PO accuracy benchmark",
    ],
  },
  {
    id: "core",
    name: "OrderDesk Core",
    price: "$750",
    cadence: "/month",
    billing: "Monthly, cancel with 30 days' notice",
    summary: "Keep the pilot running after day 10.",
    featured: false,
    includes: [
      "Up to 1,000 POs per month",
      "Hosted exception dashboard",
      "Tuning for new contractor formats",
      "Email and Slack support",
    ],
  },
  {
    id: "growth",
    name: "OrderDesk Growth + ERP Sync",
    price: "$1,500",
    cadence: "/month",
    billing: "Monthly, cancel with 30 days' notice",
    summary: "For a high-volume regional independent.",
    featured: false,
    includes: [
      "Up to 3,500 POs per month",
      "Direct API / webhook ERP integration",
      "QuickBooks, NetSuite, or Prophet 21",
      "Multi-branch routing and priority SLA",
    ],
  },
] as const;
