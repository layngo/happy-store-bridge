import { z } from "zod";
import postData from "./blogPosts.json";
import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME } from "./siteSeo";

export const BLOG_TITLE = "Lay-n-Go Blog";
export const BLOG_DESCRIPTION = "Read articles from Lay-n-Go and explore related products.";

const postSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  metaDescription: z.string().min(1).max(160),
  // Store the owner's text verbatim: do not trim, rewrite or interpret as HTML.
  text: z.string().min(1),
  format: z.enum(["markdown"]).optional(),
  image: z.string().url().startsWith("https://").optional(),
  author: z.string().min(1).optional(),
  datePublished: z.string().datetime({ offset: true }).optional(),
  dateModified: z.string().datetime({ offset: true }).optional(),
  relatedProducts: z.array(z.object({
    handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
  })).min(1),
});

export type BlogPost = z.infer<typeof postSchema>;

export function validateBlogPosts(data: unknown): BlogPost[] {
  const posts = z.array(postSchema).parse(data);
  for (const key of ["slug", "title", "metaDescription"] as const) {
    const values = posts.map((post) => post[key].trim().toLowerCase());
    if (new Set(values).size !== values.length) throw new Error(`Blog posts must have unique ${key} values`);
  }
  return posts;
}

export const BLOG_POSTS = validateBlogPosts(postData);
export const blogPostPath = (post: Pick<BlogPost, "slug">) => `/blog/${post.slug}`;

export function articleJsonLd(post: BlogPost): Record<string, unknown> {
  const url = absoluteUrl(blogPostPath(post));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.metaDescription,
    articleBody: post.text,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    publisher: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
    ...(post.image ? { image: [post.image] } : {}),
    ...(post.author ? { author: { "@type": "Person", name: post.author } } : {}),
    ...(post.datePublished ? { datePublished: post.datePublished } : {}),
    ...(post.dateModified ? { dateModified: post.dateModified } : {}),
    about: post.relatedProducts.map((product) => ({
      "@type": "Product", name: product.title, url: absoluteUrl(`/product/${product.handle}`),
    })),
  };
}

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Only the simple formatting used by approved articles; never accept raw HTML. */
export function blogArticleHtml(post: BlogPost): string {
  if (post.format !== "markdown") return `<div style="white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(post.text)}</div>`;
  const inline = (text: string) => escapeHtml(text)
    .replace(/\[([^\]]+)\]\(([^\s)]+)\)/g, (_match, label: string, href: string) => {
      if (!/^https:\/\//.test(href) && !/^\/product\/[a-z0-9-]+$/.test(href)) return label;
      return `<a class="underline" href="${href}">${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return post.text.split(/\n\n/).map((block) => {
    const heading = block.match(/^\*\*([^\n]+)\*\*$/);
    if (heading) return `<h2 class="text-2xl font-semibold mt-8 mb-4">${inline(heading[1])}</h2>`;
    const lines = block.split("\n");
    if (lines.every((line) => /^- /.test(line))) return `<ul class="list-disc pl-6 space-y-2 mb-5">${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join("")}</ul>`;
    if (lines.every((line) => /^\d+\. /.test(line))) return `<ol class="list-decimal pl-6 space-y-2 mb-5">${lines.map((line) => `<li>${inline(line.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
    return `<p class="mb-5">${inline(block).replace(/\n/g, "<br />")}</p>`;
  }).join("");
}

/** Shared by the early HTML writer; escape text without changing its words or spacing. */
export function blogPostHtml(post: BlogPost): string {
  return `<article><h1>${escapeHtml(post.title)}</h1>${blogArticleHtml(post)}</article>` +
    `<section aria-label="Related products"><h2>Related products</h2><ul>${post.relatedProducts.map((product) =>
      `<li><a href="/product/${product.handle}">${escapeHtml(product.title)}</a></li>`).join("")}</ul></section>`;
}

export function blogIndexHtml(): string {
  return `<h1>${BLOG_TITLE}</h1>${BLOG_POSTS.length ? `<ul>${BLOG_POSTS.map((post) =>
    `<li><a href="${blogPostPath(post)}">${escapeHtml(post.title)}</a><p>${escapeHtml(post.metaDescription)}</p></li>`).join("")}</ul>` : "<p>No articles published yet.</p>"}`;
}

export const blogPostImage = (post: BlogPost) => post.image ?? DEFAULT_OG_IMAGE;