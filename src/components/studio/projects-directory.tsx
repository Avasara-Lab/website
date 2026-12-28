"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  categoryFilters,
  categoryLabel,
  statusLabel,
  type CategoryFilter,
  type LabProject,
} from "@/data/projects";

export function ProjectsDirectory({
  projects,
  heading = true,
}: {
  projects: LabProject[];
  heading?: boolean;
}) {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const visible = useMemo(() => {
    if (filter === "all") return projects;
    return projects.filter((project) => project.category === filter);
  }, [filter, projects]);

  return (
    <div>
      {heading ? (
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">Projects</p>
            <h2 className="mt-3 max-w-2xl font-display text-4xl font-medium text-navy sm:text-5xl">
              What the lab has shipped.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted">
              One live product today. New tools, software, agents, and bots land here when they ship.
            </p>
          </div>
        </div>
      ) : null}

      <div
        className={`flex flex-wrap gap-2 ${heading ? "mt-8" : ""}`}
        role="tablist"
        aria-label="Filter projects by category"
      >
        {categoryFilters.map((item) => {
          const selected = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-semibold ${
                selected
                  ? "border-btn bg-btn text-on-btn"
                  : "border-line bg-surface text-navy hover:border-cyan/50"
              }`}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4" role="tabpanel">
        {visible.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-paper px-6 py-10 text-sm leading-6 text-muted">
            No shipped {filter === "all" ? "projects" : filter} yet. This directory stays empty until a
            real product is ready to list.
          </p>
        ) : (
          visible.map((project) => <ProjectCard key={project.slug} project={project} />)
        )}
      </div>
    </div>
  );
}

export function ProjectCard({ project }: { project: LabProject }) {
  return (
    <article className="panel panel-hover rounded-2xl p-6 md:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-cyan-soft px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-cyan uppercase">
          {statusLabel(project.status)}
        </span>
        <span className="rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
          {categoryLabel(project.category)}
        </span>
      </div>
      <h3 className="mt-4 font-display text-3xl text-navy">{project.name}</h3>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{project.summary}</p>
      <Link
        href={project.href}
        className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-cyan hover:underline"
      >
        {project.hrefLabel}
      </Link>
    </article>
  );
}
