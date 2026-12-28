import { ButtonLink } from "@/components/button-link";
import { Eyebrow, Section } from "@/components/section";
import { labLoop } from "@/lib/lab";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About",
  description: site.description,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <Section className="border-b border-line">
        <Eyebrow>About</Eyebrow>
        <h1 className="max-w-3xl font-display text-4xl font-medium text-navy sm:text-6xl">{site.tagline}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted">{site.description}</p>
      </Section>
      <Section tone="paper">
        <div className="grid gap-4 md:grid-cols-2">
          {labLoop.map((stage) => (
            <article key={stage.step} className="panel rounded-xl p-6">
              <p className="font-mono text-xs text-cyan">{stage.step}</p>
              <h2 className="mt-3 font-display text-3xl text-navy">{stage.name}</h2>
              <p className="mt-3 text-sm leading-6 text-muted">{stage.text}</p>
            </article>
          ))}
        </div>
        <p className="mt-10 max-w-3xl text-base leading-7 text-ink">
          Opportunity Intelligence is the first live product. Feedback Intelligence remains a synthetic
          demo. This site does not publish clients, testimonials, or customer metrics.
        </p>
        <div className="mt-8">
          <ButtonLink href="/projects" arrow>
            See the projects
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
