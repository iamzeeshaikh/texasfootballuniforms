import { extraFaqs } from "@/lib/page-faqs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { blogPosts, getBlogPost, DEFAULT_POST_IMAGE } from "@/data/blogPosts";
import { getProductBySlug, fromPriceLabel, moqCount } from "@/lib/catalog";
import { createMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return { title: "Not found" };
  return createMetadata({
    title: post.metaTitle,
    description: post.metaDescription,
    path: `/blog/${post.slug}/`,
    images: [post.image ?? DEFAULT_POST_IMAGE],
  });
}

// Render inline [anchor](/path/) markdown links as internal links, and
// [anchor](https://...) as external links that open in a new tab.
function renderRichText(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return <Fragment key={i}>{part}</Fragment>;
    const [, label, href] = m;
    if (/^https?:\/\//.test(href)) {
      return (
        <a key={i} href={href} target="_blank" rel="noopener" className="font-semibold text-red-700 underline underline-offset-2 hover:text-red-800">
          {label}
        </a>
      );
    }
    return (
      <Link key={i} href={href} className="font-semibold text-red-700 underline underline-offset-2 hover:text-red-800">
        {label}
      </Link>
    );
  });
}

const dateFmt = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" });

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const related = post.related.map((s) => getBlogPost(s)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  // The pages this guide is actually about. A post that never links out to the
  // thing it is describing sends the reader back to search for it.
  const primaryProduct = getProductBySlug(post.primaryProduct);
  const coveredProducts = [post.primaryProduct, ...post.alsoCovers]
    .map((slug) => getProductBySlug(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    datePublished: post.date,
    dateModified: post.dateModified,
    image: `${SITE_URL}${encodeURI(post.image ?? DEFAULT_POST_IMAGE)}`,
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}/`,
    author: { "@type": "Organization", name: "Texas Football Uniforms" },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
      "@type": "Organization",
      name: "Texas Football Uniforms",
      url: SITE_URL,
    },
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: primaryProduct
      ? { "@type": "Product", name: primaryProduct.name, url: `${SITE_URL}/${primaryProduct.slug}/` }
      : undefined,
    mentions: coveredProducts.map((item) => ({
      "@type": "Product",
      name: item.name,
      url: `${SITE_URL}/${item.slug}/`,
    })),
  };
  const postFaqs = [...post.faq, ...extraFaqs(`/blog/${post.slug}/`).filter((x) => !post.faq.some((f) => f.q.trim().toLowerCase() === x.question.trim().toLowerCase())).map((x) => ({ q: x.question, a: x.answer }))];
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: postFaqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <article className="section-space">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Blog", path: "/blog/" },
              { name: post.title, path: `/blog/${post.slug}/` },
            ]}
          />

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">{post.title}</h1>
          <p className="mt-3 text-sm text-neutral-500">
            {dateFmt.format(new Date(post.date))} · {post.readTime}
            {post.dateModified !== post.date ? (
              <> · Updated {dateFmt.format(new Date(post.dateModified))}</>
            ) : null}
          </p>
          <p className="mt-6 text-lg leading-8 text-neutral-700">{post.intro}</p>

          {primaryProduct && (
            <Link
              href={`/${primaryProduct.slug}/`}
              className="mt-8 flex flex-col gap-1 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 transition hover:border-red-600 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-red-700">
                  The product this guide covers
                </span>
                <span className="mt-1 block text-lg font-bold text-neutral-900">
                  {primaryProduct.name}
                </span>
              </span>
              <span className="text-sm font-semibold text-neutral-600">
                {fromPriceLabel(primaryProduct)} · minimum {moqCount(primaryProduct)}
              </span>
            </Link>
          )}

          <div className="post-body mt-10 space-y-10">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl font-bold text-neutral-900">{section.heading}</h2>
                {section.paragraphs.map((p, i) => (
                  <p key={i} className="mt-4 text-base leading-8 text-neutral-700">
                    {renderRichText(p)}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="mt-4 space-y-2">
                    {section.bullets.map((b, i) => (
                      <li key={i} className="flex gap-3 text-base leading-7 text-neutral-700">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                        <span>{renderRichText(b)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.steps && (
                  <ol className="mt-4 space-y-3">
                    {section.steps.map((step, i) => (
                      <li key={i} className="flex gap-3 text-base leading-7 text-neutral-700">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-semibold text-white">{i + 1}</span>
                        <span>{renderRichText(step)}</span>
                      </li>
                    ))}
                  </ol>
                )}
                {section.table && (
                  <div className="mt-5 overflow-x-auto">
                    <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b-2 border-neutral-900 text-neutral-900">
                          {section.table.columns.map((c) => (
                            <th key={c} className="py-2 pr-4 font-semibold">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, r) => (
                          <tr key={r} className="border-b border-neutral-200 align-top text-neutral-700">
                            {row.map((cell, c) => (
                              <td key={c} className={c === 0 ? "py-2.5 pr-4 font-semibold text-neutral-900" : "py-2.5 pr-4"}>
                                {renderRichText(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          <section className="mt-14">
            <h2 className="text-2xl font-bold text-neutral-900">Frequently asked questions</h2>
            <div className="mt-6 space-y-4">
              {postFaqs.map((f) => (
                <div key={f.q} className="rounded-2xl border border-neutral-200 p-5">
                  <h3 className="text-base font-semibold text-neutral-900">{f.q}</h3>
                  <p className="mt-2 text-sm leading-7 text-neutral-600">{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-14 rounded-3xl bg-neutral-900 p-8 text-center text-white">
            <p className="text-lg font-semibold">Ready to outfit your team?</p>
            <Link href="/contact-us/#quote-form" className="mt-5 inline-block rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700">
              Get a Free Quote
            </Link>
          </div>

          {coveredProducts.length > 0 && (
            <section className="mt-14">
              <h2 className="text-xl font-bold text-neutral-900">Pages this guide refers to</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {coveredProducts.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}/`}
                    className="flex items-baseline justify-between gap-4 rounded-2xl border border-neutral-200 p-4 transition hover:border-red-600"
                  >
                    <span className="font-semibold text-neutral-900">{item.name}</span>
                    <span className="shrink-0 text-sm text-neutral-500">{fromPriceLabel(item)}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section className="mt-14">
              <h2 className="text-xl font-bold text-neutral-900">Keep reading</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {related.map((r) => (
                  <Link key={r.slug} href={`/blog/${r.slug}/`} className="rounded-2xl border border-neutral-200 p-5 transition hover:border-red-600">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-red-700">{r.badge}</span>
                    <p className="mt-2 font-semibold text-neutral-900">{r.title}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
