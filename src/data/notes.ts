export type LabNote = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  body: string[];
};

/**
 * Build-in-public lab notes. Add a new object to publish the next entry.
 * Keep claims limited to what the lab actually ships.
 */
export const notes: LabNote[] = [
  {
    slug: "introducing-the-studio",
    title: "Introducing the Avasara Lab studio",
    date: "2026-12-28",
    excerpt:
      "Avasara Lab is a solo-founder product lab. Tools, software, agents, and bots move from research to a live product under one roof.",
    body: [
      "Avasara Lab is a product studio run by a solo founder with AI agents. The work is to find a painful, buildable wedge, ship a focused product, and decide quickly whether it earns more time.",
      "The lab builds four kinds of products: tools, software, agents, and bots. Each one starts as a research note, becomes a spec, and is built on a shared starter stack. The target for a first version is one to two weeks.",
      "The first live product is Opportunity Intelligence. It is the Avasara ops-gap application: upload operational records, read the repeated patterns, rank what to investigate, and approve agent actions. App Login opens it. This site does not publish customer counts or results for that product.",
      "The operating loop has four stages. Research looks for wedges that hurt and can be built. Spec and build turn a wedge into an MVP. Launch and market put the product on this hub, on X, and in direct outreach. A 14-day traction gate then decides whether to scale a winner, keep a lightweight tool, or sunset a dud.",
      "Lab Notes is the public log of that work. New shipped projects will appear in the directory as one additional object in the projects data file. The launch list is how to hear when the next tool or agent goes live.",
    ],
  },
];

export function noteBySlug(slug: string): LabNote | undefined {
  return notes.find((note) => note.slug === slug);
}

export function formatNoteDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
