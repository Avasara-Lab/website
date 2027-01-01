import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/button-link";
import { blogPostBySlug, formatBlogDate, listBlogPosts } from "@/lib/blog";
import { pageMetadata, site } from "@/lib/site";

export function generateStaticParams() {
  return listBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) return {};
  const metadata = pageMetadata({
    title: post.seoTitle,
    description: post.description,
    path: `/blog/${post.slug}`,
    absoluteTitle: true,
  });
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: `${post.date}T00:00:00.000Z`,
    },
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPostBySlug(slug);
  if (!post) notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seoTitle,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: new URL(`/blog/${post.slug}`, site.url).toString(),
    author: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
    },
  };

  return (
    <article className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-xs font-semibold tracking-[0.16em] text-cyan uppercase">
        <Link href="/blog" className="hover:underline">
          Blog
        </Link>
      </p>
      <p className="mt-6 font-mono text-xs text-muted">
        {formatBlogDate(post.date)} · {post.readingMinutes} min read
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-navy sm:text-5xl">{post.title}</h1>
      <div className="blog-article mt-8" dangerouslySetInnerHTML={{ __html: post.html }} />
      <aside className="mt-12 rounded-xl border border-line bg-paper p-6">
        <h2 className="text-2xl font-semibold text-navy">Next step</h2>
        <p className="mt-3 text-sm leading-6 text-muted">
          Continue with the matching Avasara Lab page, or send the requirement through the enquiry form.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink href={post.ctaHref} arrow>
            {post.ctaLabel}
          </ButtonLink>
          <ButtonLink href={post.contactHref} variant="secondary">
            Tell us your requirement
          </ButtonLink>
        </div>
      </aside>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
    </article>
  );
}
