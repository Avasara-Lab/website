export const projectCategories = ["tools", "software", "agents", "bots"] as const;

export type ProjectCategory = (typeof projectCategories)[number];

export type ProjectStatus = "live" | "building" | "research";

export type LabProject = {
  slug: string;
  name: string;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  href: string;
  hrefLabel: string;
};

export const categoryFilters = [
  { id: "all", label: "All" },
  { id: "tools", label: "Tools" },
  { id: "software", label: "Software" },
  { id: "agents", label: "Agents" },
  { id: "bots", label: "Bots" },
] as const;

export type CategoryFilter = (typeof categoryFilters)[number]["id"];

/**
 * Shipped and in-progress lab projects. Add a new object here when a project
 * is ready to list. Do not invent products, user counts, or customer results.
 */
export const projects: LabProject[] = [
  {
    slug: "opportunity-intelligence",
    name: "Opportunity Intelligence",
    category: "software",
    status: "live",
    summary:
      "The first live Avasara Lab product. It reads operational records, surfaces ops gaps as ranked opportunities, and keeps a person in the loop before an agent acts.",
    href: "/login",
    hrefLabel: "Open the app",
  },
];

export function projectsForFilter(filter: CategoryFilter): LabProject[] {
  if (filter === "all") return projects;
  return projects.filter((project) => project.category === filter);
}

export function categoryLabel(category: ProjectCategory): string {
  return categoryFilters.find((item) => item.id === category)?.label ?? category;
}

export function statusLabel(status: ProjectStatus): string {
  if (status === "live") return "Live";
  if (status === "building") return "Building";
  return "Research";
}
