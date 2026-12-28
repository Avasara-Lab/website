import { ProjectsDirectory } from "@/components/studio/projects-directory";
import { projects } from "@/data/projects";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "Tools, software, agents, and bots from Avasara Lab. Opportunity Intelligence is the first live product.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">Projects</p>
      <h1 className="mt-3 max-w-3xl font-display text-5xl font-medium text-navy sm:text-6xl">
        The lab directory.
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
        Filter by tools, software, agents, and bots. Empty categories stay empty until a real product
        ships. Opportunity Intelligence is live and opens at App Login.
      </p>
      <div className="mt-10">
        <ProjectsDirectory projects={projects} heading={false} />
      </div>
    </section>
  );
}
