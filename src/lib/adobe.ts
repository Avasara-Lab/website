/**
 * Public Adobe Experience Cloud services offer.
 * Primary CTAs on /adobe read `enquiryHref`. Do not use the OrderDesk Calendly link.
 */
export const adobe = {
  name: "Avasara Lab Adobe Experience Cloud services",
  path: "/adobe",
  contactEmail: "jaivin@avasaralab.com",
  enquiryHref: "/contact?help=adobe&source=adobe",
  bookHref: "/book/adobe-intro",
  enquiryCtaLabel: "Book a 20-minute intro",
  requirementCtaLabel: "Tell us your requirement",
  emailCtaHref:
    "mailto:jaivin@avasaralab.com?subject=Adobe%20services%20enquiry",
  title: "Adobe Experience Cloud delivery for agencies, staffing firms, and enterprises",
  description:
    "Independent Adobe Experience Platform, Journey Optimizer, and Customer Journey Analytics delivery. Contract specialists, dedicated remote engineers, white-label capacity, and fixed-scope projects. Avasara Lab is not an Adobe partner.",
  disclaimer:
    "Avasara Lab is an independent consultancy and is not affiliated with or endorsed by Adobe. Adobe, Adobe Experience Platform, and related product names are trademarks of Adobe Inc.",
  credentials:
    "Our Adobe practice is led by a three-time Adobe Certified Expert (Journey Optimizer, Real-Time CDP, Customer Journey Analytics) with 5+ years implementing Adobe Experience Platform programs for enterprises in telecom, retail, financial services, and healthcare, backed by a vetted network of Adobe specialists.",
} as const;

export const adobeAudiences = [
  "Adobe partner agencies needing overflow capacity",
  "Staffing firms placing Adobe contractors",
  "Enterprises running Adobe Experience Platform",
] as const;

export const adobeCapabilities = [
  {
    title: "Adobe Experience Platform and Real-Time CDP",
    items: [
      "XDM schema design and data modeling",
      "Streaming, batch, and edge ingestion",
      "Identity graph and merge policies",
      "Audiences and destinations",
      "Query Service",
      "Data governance and consent labels",
    ],
  },
  {
    title: "Adobe Journey Optimizer",
    items: [
      "Email, SMS, and push journeys",
      "Custom events and actions",
      "Channel surfaces",
      "AJO Decisioning: strategies, offer collections, and decision rules",
      "Scripted bulk rule creation",
    ],
  },
  {
    title: "Customer Journey Analytics and Adobe Analytics",
    items: [
      "CJA connections, data views, and dashboards",
      "Report suites",
      "Processing rules",
    ],
  },
  {
    title: "Data collection",
    items: [
      "Adobe Tags (Launch)",
      "Web SDK and Mobile SDK",
      "Edge Network datastreams",
      "End-to-end QA with AEP Debugger and Adobe Assurance",
    ],
  },
  {
    title: "Integrations",
    items: ["Snowflake", "AWS S3", "Salesforce", "REST APIs"],
  },
  {
    title: "AI-assisted CX operations",
    items: [
      "AI agents can speed up audience and journey building",
      "A person reviews and approves the work before it goes live",
    ],
  },
] as const;

export const adobeNetworkCapabilities = [
  "Adobe Experience Manager (AEM)",
  "Adobe Target",
] as const;

export const adobeEngagements = [
  {
    id: "contract",
    title: "Contract Adobe specialists",
    text: "Remote specialists for a flexible duration, engaged on corp-to-corp or other B2B contracts.",
  },
  {
    id: "dedicated",
    title: "Dedicated remote AEP/AJO engineers",
    text: "Named remote engineers on a monthly engagement for ongoing platform, journey, or analytics work.",
  },
  {
    id: "white-label",
    title: "White-label delivery capacity",
    text: "Overflow delivery for agencies and consultancies. The work can sit behind your client relationship.",
  },
  {
    id: "fixed",
    title: "Fixed-scope projects",
    text: "AEP / AJO / CJA Health Check in 1–2 weeks, from $3,500. Journey Build Sprint in 2 weeks.",
  },
  {
    id: "retainer",
    title: "Managed support and optimization",
    text: "Ongoing retainers for platform support, journey changes, audience work, and measurement follow-through.",
  },
] as const;

export const adobeReasons = [
  {
    title: "Certified-expert-led delivery",
    text: "The practice is led by a three-time Adobe Certified Expert, with specialists drawn from a vetted network.",
  },
  {
    title: "Fast start as a goal",
    text: "We aim to match a specialist in days once the requirement and fit are clear. That timing is a goal. Start dates still depend on access, paperwork, and availability.",
  },
  {
    title: "Timezone coverage from India",
    text: "Working hours from India can overlap UK, EU, Middle East, and US teams. Coverage is planned around the engagement, not assumed as 24/7.",
  },
  {
    title: "Flexible contracts",
    text: "Contract, monthly dedicated, white-label, fixed-scope, and retainer models are available. The commercial shape follows the requirement.",
  },
  {
    title: "A direct specialist model",
    text: "Quotes follow the scope. Buyers comparing a large systems-integrator programme can ask for a scoped independent alternative.",
  },
] as const;

export const adobeSteps = [
  {
    title: "Discovery call",
    text: "Share the Adobe products in play, the outcome you need, and whether this is overflow, staffing, or an enterprise programme.",
  },
  {
    title: "Requirements and fit",
    text: "We confirm scope, timezone overlap, contract type, and whether the work sits in our core practice or the specialist network.",
  },
  {
    title: "Specialist profile or proposal",
    text: "You receive a specialist profile, a fixed-scope proposal, or a retainer outline, depending on the engagement.",
  },
  {
    title: "Kickoff",
    text: "Access, environments, success criteria, and the weekly reporting rhythm are agreed before delivery starts.",
  },
  {
    title: "Delivery and weekly reporting",
    text: "Work proceeds against the agreed scope, with a weekly written update on progress, blockers, and next steps.",
  },
] as const;

export const adobeFaqs = [
  {
    q: "Are you an Adobe partner?",
    a: "No. Avasara Lab is an independent consultancy and is not affiliated with or endorsed by Adobe. Our team holds individual Adobe certifications. We do not claim Adobe partner status.",
  },
  {
    q: "What contract types do you support?",
    a: "Corp-to-corp and other B2B contracts for remote specialists, monthly dedicated engineers, white-label delivery for agencies and consultancies, fixed-scope projects, and ongoing retainers.",
  },
  {
    q: "Which time zones do you cover?",
    a: "Delivery is based in India. We plan overlap with UK, EU, Middle East, and US working hours around the engagement.",
  },
  {
    q: "How fast can we start?",
    a: "Matching a specialist in days is the goal once requirements and fit are clear. Start dates depend on access, contract paperwork, and specialist availability. We do not guarantee a start date on this page.",
  },
  {
    q: "Do you sign NDAs, and who owns the IP?",
    a: "Yes, we can work under an NDA. Intellectual property ownership is agreed in the contract before kickoff. For white-label work, the client relationship stays with the agency or consultancy unless the contract says otherwise.",
  },
] as const;
