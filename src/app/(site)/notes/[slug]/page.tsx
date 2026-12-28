import Link from "next/link";
import { notFound } from "next/navigation";
import { formatNoteDate, noteBySlug, notes } from "@/data/notes";
import { pageMetadata } from "@/lib/site";

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = noteBySlug(slug);
  if (!note) {
    return pageMetadata({
      title: "Lab Note",
      description: "A note from the Avasara Lab build log.",
      path: `/notes/${slug}`,
    });
  }
  return pageMetadata({
    title: note.title,
    description: note.excerpt,
    path: `/notes/${note.slug}`,
  });
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = noteBySlug(slug);
  if (!note) notFound();

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">
        <Link href="/" className="hover:underline">
          Main site
        </Link>
        <span className="mx-2 text-muted">/</span>
        <Link href="/notes" className="hover:underline">
          Lab Notes
        </Link>
      </p>
      <p className="mt-6 font-mono text-xs text-muted">{formatNoteDate(note.date)}</p>
      <h1 className="mt-3 font-studio text-4xl font-medium text-navy sm:text-5xl">{note.title}</h1>
      <div className="mt-8 grid gap-5 text-base leading-7 text-muted">
        {note.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
