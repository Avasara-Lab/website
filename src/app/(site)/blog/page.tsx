import Link from "next/link";
import { Eyebrow, Section } from "@/components/section";
import { formatBlogDate, listBlogPosts } from "@/lib/blog";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Blog",
  description:
    "Practical notes from Avasara Lab on wholesale order operations and Adobe Experience Cloud delivery.",
  path: "/blog",
});

export default function BlogIndexPage() {
  const posts = listBlogPosts();
  return (
    <Section>
      <Eyebrow>Blog</Eyebrow>
      <h1 className="max-w-3xl text-4xl font-semibold text-navy sm:text-5xl">
        Notes on the work behind the offer.
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
        Short articles on manual PO entry cost and Adobe Journey Optimizer decisioning.
      </p>
      <ol className="mt-12 grid gap-4">
        {posts.map((post) => (
          <li key={post.slug}>
            <article className="panel panel-hover rounded-xl p-6">
              <p className="font-mono text-xs text-muted">
                {formatBlogDate(post.date)} · {post.readingMinutes} min read
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-navy">
                <Link href={`/blog/${post.slug}`} className="hover:underline">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">{post.description}</p>
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
