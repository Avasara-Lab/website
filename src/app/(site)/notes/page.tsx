import Link from "next/link";
import { formatNoteDate, notes } from "@/data/notes";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Lab Notes",
  description: "Build-in-public notes from Avasara Lab on research, shipping, and the studio loop.",
  path: "/notes",
});

export default function NotesPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">
        <Link href="/" className="hover:underline">
          Main site
        </Link>
        <span className="mx-2 text-muted">/</span>
        Lab Notes
      </p>
      <h1 className="mt-3 font-studio text-5xl font-medium text-navy sm:text-6xl">A public build log.</h1>
      <p className="mt-5 text-base leading-7 text-muted">
        Notes from the studio: what we researched, what shipped, and what the 14-day gate decided.
      </p>
      <ol className="mt-12 grid gap-6">
        {notes.map((note) => (
          <li key={note.slug}>
            <article className="panel panel-hover rounded-2xl p-6">
              <p className="font-mono text-xs text-muted">{formatNoteDate(note.date)}</p>
              <h2 className="mt-3 font-studio text-3xl text-navy">
                <Link href={`/notes/${note.slug}`} className="hover:underline">
                  {note.title}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">{note.excerpt}</p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
