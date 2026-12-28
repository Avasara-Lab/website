import Link from "next/link";
import { ButtonLink } from "@/components/button-link";
import { LaunchListForm } from "@/components/studio/launch-list-form";
import { ProjectsDirectory } from "@/components/studio/projects-directory";
import { formatNoteDate, notes } from "@/data/notes";
import { projects } from "@/data/projects";
import { labLoop, studio } from "@/lib/lab";

export function StudioHome() {
  const latest = notes[0];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="lab-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-6xl items-end gap-12 px-5 py-16 md:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-cyan uppercase">Avasara Lab Studio</p>
            <h1 className="mt-5 max-w-3xl font-studio text-5xl leading-[0.95] font-medium tracking-tight text-navy sm:text-6xl lg:text-7xl">
              {studio.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg sm:leading-8">{studio.lede}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/studio#projects" arrow>
                See the projects
              </ButtonLink>
              <ButtonLink href="/studio#how-we-build" variant="secondary">
                How we build
              </ButtonLink>
            </div>
          </div>
          <aside className="lg:col-span-5">
            <div className="panel rounded-2xl p-6">
              <p className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">Lab loop</p>
              <ol className="mt-5 grid gap-4">
                {labLoop.map((stage) => (
                  <li key={stage.step} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                    <span className="font-mono text-xs text-cyan">{stage.step}</span>
                    <div>
                      <p className="text-sm font-semibold text-navy">{stage.name}</p>
                      <p className="mt-1 text-sm leading-6 text-muted">{stage.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>

      <section id="projects" className="scroll-mt-24 border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <ProjectsDirectory projects={projects} />
        </div>
      </section>

      <section id="how-we-build" className="scroll-mt-24 bg-inverse text-on-inverse">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">How we build</p>
          <h2 className="mt-3 max-w-2xl font-studio text-4xl font-medium sm:text-5xl">
            Four stages. Then a decision.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-on-inverse/75">
            Research a wedge, ship an MVP, put it in front of people, and let a 14-day gate decide what
            stays.
          </p>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {labLoop.map((stage) => (
              <li key={stage.step} className="rounded-2xl border border-on-inverse/15 bg-on-inverse/5 p-5">
                <span className="font-mono text-xs text-cyan">{stage.step}</span>
                <h3 className="mt-3 font-studio text-2xl">{stage.name}</h3>
                <p className="mt-3 text-sm leading-6 text-on-inverse/75">{stage.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">Lab Notes</p>
              <h2 className="mt-3 font-studio text-4xl font-medium text-navy sm:text-5xl">
                Building in public.
              </h2>
            </div>
            <Link href="/notes" className="text-sm font-semibold text-cyan hover:underline">
              All notes
            </Link>
          </div>
          {latest ? (
            <article className="panel mt-8 rounded-2xl p-6 md:p-8">
              <p className="font-mono text-xs text-muted">{formatNoteDate(latest.date)}</p>
              <h3 className="mt-3 font-studio text-3xl text-navy">
                <Link href={`/notes/${latest.slug}`} className="hover:underline">
                  {latest.title}
                </Link>
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{latest.excerpt}</p>
              <Link
                href={`/notes/${latest.slug}`}
                className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-cyan hover:underline"
              >
                Read the note
              </Link>
            </article>
          ) : null}
        </div>
      </section>

      <section id="launch-list" className="scroll-mt-24 bg-paper">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 md:grid-cols-12 md:px-8 md:py-24">
          <div className="md:col-span-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">Launch list</p>
            <h2 className="mt-3 font-studio text-4xl font-medium text-navy sm:text-5xl">
              Hear when the next product ships.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Leave an email for new tool and agent launches. The lab writes when something is actually
              live.
            </p>
          </div>
          <div className="md:col-span-7">
            <LaunchListForm />
          </div>
        </div>
      </section>
    </>
  );
}
