import { describe, expect, it } from "vitest";
import { articleJsonLd, blogArticleHtml, blogPostHtml, blogPostPath, validateBlogPosts, type BlogPost } from "./blog";

// Test-only article: never included in the published content source.
const post: BlogPost = {
  slug: "exact-text-test",
  title: "Owner's exact title",
  metaDescription: "Owner's article description.",
  text: "First line.  Two spaces.\n\nMerry Christmas & Happy Holidays!\n<script>Not executable</script>\n",
  relatedProducts: [{ handle: "lay-n-go-cosmo-20", title: 'Lay-n-Go Cosmo (20")' }],
};

describe("blog publishing rules", () => {
  it("formats approved text without rewriting it and makes product and source links clickable", () => {
    const markdown: BlogPost = { ...post, format: "markdown", text: '**Quick answers**\n\nTry [Cosmo](/product/lay-n-go-cosmo-20).\n\nRead [TSA](https://www.tsa.gov/travel/security-screening/liquids-aerosols-gels-rule).\n\n<script>alert(1)</script>\n\n[Unsafe](javascript:alert(1))' };
    const html = document.createElement("div");
    html.innerHTML = blogArticleHtml(markdown);
    expect(html.querySelector("h2")?.textContent).toBe("Quick answers");
    expect(html.querySelector("a")?.getAttribute("href")).toBe("/product/lay-n-go-cosmo-20");
    expect(html.querySelector('a[href^="https://www.tsa.gov"]')).not.toBeNull();
    expect(html.querySelector("script")).toBeNull();
    expect(html.querySelector('a[href^="javascript:"]')).toBeNull();
    expect(articleJsonLd(markdown).articleBody).toBe(markdown.text);
  });
  it("preserves every supplied character in article text and structured data", () => {
    const [validated] = validateBlogPosts([post]);
    const html = document.createElement("div");
    html.innerHTML = blogPostHtml(validated);
    expect(html.querySelector("article div")?.textContent).toBe(post.text);
    expect(html.querySelector("article script")).toBeNull();
    expect(articleJsonLd(validated).articleBody).toBe(post.text);
    expect(articleJsonLd(validated).headline).toBe(post.title);
  });

  it("rejects duplicate addresses, titles and descriptions", () => {
    expect(() => validateBlogPosts([post, { ...post, title: "Other", metaDescription: "Other description" }])).toThrow("unique slug");
    expect(() => validateBlogPosts([post, { ...post, slug: "other", metaDescription: "Other description" }])).toThrow("unique title");
    expect(() => validateBlogPosts([post, { ...post, slug: "other", title: "Other" }])).toThrow("unique metaDescription");
  });

  it("does not invent authors or publication dates", () => {
    const schema = articleJsonLd(post);
    expect(schema).not.toHaveProperty("author");
    expect(schema).not.toHaveProperty("datePublished");
    expect(schema).not.toHaveProperty("dateModified");
    expect(schema.mainEntityOfPage).toEqual({ "@type": "WebPage", "@id": "https://layngo.com/blog/exact-text-test" });
  });

  it("links related products separately without editing the article", () => {
    const html = document.createElement("div");
    html.innerHTML = blogPostHtml(post);
    expect(html.querySelector("section a")?.getAttribute("href")).toBe("/product/lay-n-go-cosmo-20");
    expect(html.querySelector("article a")).toBeNull();
    expect(blogPostPath(post)).toBe("/blog/exact-text-test");
    expect(() => validateBlogPosts([{ ...post, slug: "../checkout" }])).toThrow();
    expect(() => validateBlogPosts([{ ...post, relatedProducts: [] }])).toThrow();
  });
});