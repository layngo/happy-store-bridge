/**
 * After build, writes dist/<route>/index.html copies of the app shell that
 * already carry, before JavaScript runs:
 *  - the page's own title, description, canonical and og/twitter tags,
 *  - its structured data (Product, Breadcrumb, FAQ, lists),
 *  - one <h1> and the page's main text inside #root (visually hidden; React
 *    replaces it on mount), so readers that do not run JavaScript get content.
 * Keep the route list in step with scripts/generate-sitemap.mjs.
 */
import type { Plugin } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join, resolve } from "path";

const SITE_URL = "https://layngo.com";
const SITE_NAME = "Lay-n-Go";
const MAX_PRERENDER_PAGES = 5000;
const SHOPIFY_URL = "https://layngo-new.myshopify.com/api/2026-10/graphql.json";
const TOKEN = "2c8a6550838731f6030da2127100d9c9";

const STATIC_PATHS = [
  "/collections",
  "/shop/cosmetic-bags",
  "/pages/about-us",
  "/pages/contact",
  "/pages/press",
  "/pages/return-policy",
  "/policies/shipping-policy",
  "/policies/terms-of-service",
  "/policies/privacy-policy",
  "/policies/sms-policy",
  "/pages/lay-n-go-patents",
  "/pages/business-license-certification",
  "/pages/small-businesses",
];

const COLLECTIONS_DESCRIPTION =
  "Browse all Lay-n-Go collections: Cosmo cosmetic bags, Play toy mats, Tech & Travel, Nail Solutions, Pet gear, and Outdoor / Tactical organizers.";

type Json = Record<string, unknown>;
type Page = {
  title: string;
  description: string;
  /** Canonical path when it differs from the page's own path. */
  canonicalPath?: string;
  noindex?: boolean;
  ogType?: string;
  image?: string;
  jsonLd?: Json[];
  /** Inner HTML for the no-JavaScript body. */
  body: string;
};

type ShopifyVariant = {
  title: string;
  sku: string | null;
  barcode: string | null;
  availableForSale: boolean;
  price: { amount: string; currencyCode: string };
};
type ShopifyProduct = {
  handle: string;
  title: string;
  description: string;
  tags: string[];
  images: { edges: { node: { url: string } }[] };
  variants: { edges: { node: ShopifyVariant }[] };
};
type ShopifyCollection = {
  handle: string;
  title: string;
  description: string;
  products: { edges: { node: { handle: string; title: string } }[] };
};

const pageTitle = (t: string) => (/lay-n-go/i.test(t) ? t : `${t}: ${SITE_NAME}`);
const strip = (h: string) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
function truncate(text: string, max: number) {
  const t = text.trim();
  if (t.length <= max) return t;
  const s = t.slice(0, max - 1);
  const sp = s.lastIndexOf(" ");
  return `${(sp > 40 ? s.slice(0, sp) : s).trim()}…`;
}
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const link = (path: string, text: string) => `<a href="${esc(path)}">${esc(text)}</a>`;
const list = (items: string[]) => (items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : "");
const para = (text: string) => (text ? `<p>${esc(text)}</p>` : "");

async function shopify(query: string, variables: Record<string, unknown> = {}) {
  const res = await fetch(SHOPIFY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Shopify HTTP ${res.status}`);
  const json = (await res.json()) as { data?: any; errors?: unknown[] }; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (json.errors?.length) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

async function fetchProducts(): Promise<ShopifyProduct[]> {
  const out: ShopifyProduct[] = [];
  let after: string | null = null;
  for (;;) {
    const d = await shopify(
      `query($after:String){products(first:50,after:$after){pageInfo{hasNextPage endCursor} edges{node{
        handle title description tags
        images(first:10){edges{node{url}}}
        variants(first:100){edges{node{title sku barcode availableForSale price{amount currencyCode}}}}
      }}}}`,
      { after },
    );
    out.push(...d.products.edges.map((e: { node: ShopifyProduct }) => e.node));
    if (!d.products.pageInfo.hasNextPage) break;
    after = d.products.pageInfo.endCursor;
  }
  return out;
}

async function fetchCollections(): Promise<ShopifyCollection[]> {
  const d = await shopify(
    `{collections(first:100){edges{node{handle title description products(first:100){edges{node{handle title}}}}}}}`,
  );
  return d.collections.edges.map((e: { node: ShopifyCollection }) => e.node);
}

/** Replace one head tag, wherever its attributes sit; fail loudly when the shell changed. */
function swap(html: string, pattern: RegExp, replacement: string) {
  if (!pattern.test(html)) throw new Error(`[prerender-head] tag not found: ${pattern}`);
  return html.replace(pattern, () => replacement);
}

function applyPage(template: string, path: string, page: Page) {
  const url = `${SITE_URL}${page.canonicalPath ?? path}`;
  const title = esc(pageTitle(page.title));
  const desc = esc(truncate(page.description, 160));
  const ogDesc = esc(truncate(page.description, 200));
  const rh = 'data-rh="true"';
  let html = template;
  html = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  html = swap(html, /<meta [^>]*name="description"[^>]*>/, `<meta ${rh} name="description" content="${desc}" />`);
  html = swap(html, /<link [^>]*rel="canonical"[^>]*>/, `<link ${rh} rel="canonical" href="${url}" />`);
  html = swap(html, /<meta [^>]*property="og:url"[^>]*>/, `<meta ${rh} property="og:url" content="${url}" />`);
  html = swap(html, /<meta [^>]*property="og:title"[^>]*>/, `<meta ${rh} property="og:title" content="${title}" />`);
  html = swap(html, /<meta [^>]*name="twitter:title"[^>]*>/, `<meta ${rh} name="twitter:title" content="${title}" />`);
  html = swap(
    html,
    /<meta [^>]*property="og:description"[^>]*>/,
    `<meta ${rh} property="og:description" content="${ogDesc}" />`,
  );
  html = swap(
    html,
    /<meta [^>]*name="twitter:description"[^>]*>/,
    `<meta ${rh} name="twitter:description" content="${ogDesc}" />`,
  );
  if (page.ogType) {
    html = swap(html, /<meta [^>]*property="og:type"[^>]*>/, `<meta ${rh} property="og:type" content="${page.ogType}" />`);
  }
  if (page.image) {
    const img = esc(page.image);
    html = swap(html, /<meta [^>]*property="og:image"[^>]*>/, `<meta ${rh} property="og:image" content="${img}" />`);
    html = swap(html, /<meta [^>]*name="twitter:image"[^>]*>/, `<meta ${rh} name="twitter:image" content="${img}" />`);
    html = html.replace(/\s*<meta [^>]*property="og:image:(width|height|alt)"[^>]*>/g, "");
  }
  if (page.noindex) {
    for (const bot of ["robots", "googlebot", "bingbot"]) {
      html = swap(
        html,
        new RegExp(`<meta [^>]*name="${bot}"[^>]*>`),
        `<meta ${rh} name="${bot}" content="noindex, nofollow" />`,
      );
    }
  }
  const schemas = (page.jsonLd ?? [])
    .map((s) => `<script ${rh} type="application/ld+json">${JSON.stringify(s).replace(/</g, "\\u003c")}</script>`)
    .join("\n    ");
  if (schemas) html = swap(html, /<\/head>/, `    ${schemas}\n</head>`);
  const hidden =
    "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);border:0";
  html = swap(
    html,
    /<div id="root"><\/div>/,
    `<div id="root"><div data-prerendered style="${hidden}">${page.body}</div></div>`,
  );
  return html;
}

export function prerenderHeadPlugin(): Plugin {
  let outDir = "dist";
  let root = process.cwd();
  return {
    name: "prerender-head",
    apply: "build",
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir);
      root = c.root;
    },
    async closeBundle() {
      const { createServer } = await import("vite");
      const server = await createServer({
        root,
        configFile: false,
        logLevel: "silent",
        appType: "custom",
        server: { middlewareMode: true, hmr: false },
        resolve: { alias: { "@": join(root, "src") } },
      });
      /* eslint-disable @typescript-eslint/no-explicit-any */
      let seo: any, staticSeo: any, faqs: any, details: any, pressLayout: any, pressMeta: any, blog: any;
      /* eslint-enable @typescript-eslint/no-explicit-any */
      try {
        seo = await server.ssrLoadModule("/src/lib/siteSeo.ts");
        staticSeo = await server.ssrLoadModule("/src/lib/staticPageSeo.ts");
        faqs = await server.ssrLoadModule("/src/lib/productFaqs.ts");
        details = await server.ssrLoadModule("/src/lib/productDetails.ts");
        pressLayout = await server.ssrLoadModule("/src/lib/pressArchiveLayout.ts");
        pressMeta = await server.ssrLoadModule("/src/lib/pressCategoryMeta.ts");
        blog = await server.ssrLoadModule("/src/lib/blog.ts");
      } finally {
        await server.close();
      }
      const getStaticPageSeo: (p: string) => { title?: string; canonicalPath?: string; description: string } =
        staticSeo.getStaticPageSeo;
      const site = [seo.organizationJsonLd(), seo.webSiteJsonLd()] as Json[];

      let products: ShopifyProduct[] = [];
      let collections: ShopifyCollection[] = [];
      try {
        [products, collections] = await Promise.all([fetchProducts(), fetchCollections()]);
        collections = collections.filter((c) => !["frontpage", "homepage"].includes(c.handle));
      } catch (err) {
        console.warn("[prerender-head] Shopify fetch failed; only static pages prerendered:", err);
      }

      const siteLinks = list([
        link("/", "Lay-n-Go home"),
        link("/collections", "All collections"),
        ...collections.map((c) => link(`/collections/${c.handle}`, c.title)),
        ...products.map((p) => link(`/product/${p.handle}`, p.title)),
        link("/pages/about-us", "About Us"),
        link("/blog", "Blog"),
        link("/pages/press", "Press"),
        link("/pages/contact", "Contact"),
        link("/policies/shipping-policy", "Shipping Policy"),
        link("/pages/return-policy", "Return Policy"),
      ]);
      const withNav = (main: string) => `<main>${main}</main><nav aria-label="Site">${siteLinks}</nav>`;

      const template = readFileSync(join(outDir, "index.html"), "utf8");
      const pages = new Map<string, Page>();

      pages.set("/blog", {
        title: blog.BLOG_TITLE,
        description: blog.BLOG_DESCRIPTION,
        jsonLd: [...site, seo.itemListJsonLd(blog.BLOG_TITLE, blog.BLOG_POSTS.map((post: { slug: string; title: string }) => ({
          name: post.title, url: blog.blogPostPath(post),
        })))],
        body: withNav(blog.blogIndexHtml()),
      });
      for (const post of blog.BLOG_POSTS) {
        pages.set(blog.blogPostPath(post), {
          title: post.title, description: post.metaDescription, ogType: "article",
          image: blog.blogPostImage(post), jsonLd: [...site, blog.articleJsonLd(post)],
          body: withNav(blog.blogPostHtml(post)),
        });
      }

      // Home (also what unknown addresses fall back to).
      const homeFaqs = seo.HOME_FAQS as { question: string; answer: string }[];
      const homeMeta = {
        title: template.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.replace(/&amp;/g, "&") ?? SITE_NAME,
        description: template.match(/<meta [^>]*name="description" content="([^"]*)"/)?.[1]?.replace(/&amp;/g, "&") ?? "",
      };
      pages.set("/", {
        ...homeMeta,
        jsonLd: [...site, seo.faqJsonLd(homeFaqs)],
        body: withNav(
          `<h1>${esc(seo.SITE_TAGLINE)}</h1>${para(homeMeta.description)}<h2>Common questions</h2>${homeFaqs
            .map((f) => `<h3>${esc(f.question)}</h3>${para(f.answer)}`)
            .join("")}`,
        ),
      });

      for (const path of STATIC_PATHS) {
        const s = getStaticPageSeo(path);
        const title = s.title ?? (path === "/collections" ? "Shop Collections" : SITE_NAME);
        const description = path === "/collections" ? COLLECTIONS_DESCRIPTION : s.description;
        pages.set(path, {
          title,
          description,
          canonicalPath: s.canonicalPath,
          jsonLd: site,
          body: withNav(`<h1>${esc(title)}</h1>${para(description)}`),
        });
      }

      // Press sub-pages.
      const archive = pressLayout.buildPressArchiveLayout();
      type Article = { title?: string; publication?: string; url?: string; href?: string };
      const articleList = (articles: Article[]) =>
        list(
          articles
            .map((a) => [a.publication, a.title].filter(Boolean).join(": "))
            .filter(Boolean)
            .map((t) => esc(t)),
        );
      for (const meta of pressMeta.PRESS_CATEGORY_META as { slug: string; displayTitle: string }[]) {
        const path = `/pages/press/category/${meta.slug}`;
        const category = pressMeta.getPressCategoryBySlug(meta.slug) as { articles: Article[] } | undefined;
        const description = getStaticPageSeo(path).description;
        pages.set(path, {
          title: meta.displayTitle,
          description,
          jsonLd: site,
          body: withNav(`<h1>${esc(meta.displayTitle)}</h1>${para(description)}${articleList(category?.articles ?? [])}`),
        });
      }
      for (const range of pressLayout.PRESS_YEAR_RANGES as { id: string; start: number; end: number; label: string }[]) {
        const path = `/pages/press/${range.id}`;
        const description = getStaticPageSeo(path).description;
        const articles = pressLayout.articlesForYearRange(archive.articlesByYear, range.start, range.end) as Article[];
        pages.set(path, {
          title: `Press ${range.label}`,
          description,
          jsonLd: site,
          body: withNav(`<h1>Lay-n-Go press, ${esc(range.label)}</h1>${para(description)}${articleList(articles)}`),
        });
      }

      pages.set("/cart", {
        title: "Your Cart | Lay-n-Go",
        description: "Review the items in your bag and checkout.",
        noindex: true,
        body: "<h1>Your bag</h1>",
      });

      for (const c of collections) {
        const path = `/collections/${c.handle}`;
        const s = getStaticPageSeo(path);
        const custom = path === "/collections/military-first-responder" ? s : undefined;
        const title = custom?.title ?? c.title;
        const description =
          custom?.description ||
          strip(c.description || "") ||
          `Shop the ${c.title} collection from Lay-n-Go: patented drawstring mats and organizers that open flat and cinch closed.`;
        const items = c.products.edges.map((e) => ({ name: e.node.title, url: `/product/${e.node.handle}` }));
        pages.set(path, {
          title,
          description,
          jsonLd: [
            ...site,
            seo.itemListJsonLd(title, items),
            seo.breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Collections", path: "/collections" },
              { name: title, path },
            ]),
          ],
          body: withNav(
            `<h1>${esc(title)}</h1>${para(strip(c.description || "") || description)}${list(
              items.map((i) => link(i.url, i.name)),
            )}`,
          ),
        });
      }

      for (const p of products) {
        const path = `/product/${p.handle}`;
        const text = strip(p.description || "");
        const description =
          text ||
          `Shop the ${p.title}: patented Lay-n-Go drawstring organizer that opens flat and cinches closed for travel and storage.`;
        const variants = p.variants.edges.map((e) => e.node);
        const currency = variants[0]?.price.currencyCode ?? "USD";
        const faqItems = faqs.resolveProductFaqSection(p.handle, p.title).items as { question: string; answer: string }[];
        const rows = details.getProductDetailRows(p.handle) as { label: string; value: string }[];
        const prices = variants.map((v) => Number(v.price.amount)).filter((n) => Number.isFinite(n));
        const low = Math.min(...prices);
        const high = Math.max(...prices);
        const priceText = prices.length
          ? `Price: ${low === high ? `$${low.toFixed(2)}` : `$${low.toFixed(2)} to $${high.toFixed(2)}`} ${currency}`
          : "";
        const colors = variants.length > 1 ? `Options: ${variants.map((v) => v.title).join(", ")}` : "";
        const page: Page = {
          title: p.title,
          description,
          ogType: "product",
          image: p.images.edges[0]?.node.url,
          jsonLd: [
            ...site,
            seo.productJsonLd({
              name: p.title,
              description: text || p.title,
              handle: p.handle,
              images: p.images.edges.map((e) => e.node.url),
              currency,
              variants: variants.map((v) => ({
                title: v.title,
                sku: v.sku,
                barcode: v.barcode,
                price: v.price.amount,
                available: v.availableForSale,
              })),
              tags: p.tags,
            }),
            seo.breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Collections", path: "/collections" },
              { name: p.title, path },
            ]),
            seo.faqJsonLd(faqItems),
          ],
          body: withNav(
            `<h1>${esc(p.title)}</h1><p>Brand: ${SITE_NAME}</p>${para(priceText)}${para(colors)}${para(text)}` +
              `<h2>Product details</h2><dl>${rows.map((r) => `<dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd>`).join("")}</dl>` +
              `<h2>Frequently asked questions</h2>${faqItems.map((f) => `<h3>${esc(f.question)}</h3>${para(f.answer)}`).join("")}`,
          ),
        };
        pages.set(path, page);
        // Shopify-style address: same content, canonical points at the real product page.
        pages.set(`/products/${p.handle}`, { ...page, canonicalPath: path });
      }

      if (pages.size > MAX_PRERENDER_PAGES) throw new Error(`[prerender-head] ${pages.size} pages exceeds the ${MAX_PRERENDER_PAGES} page safety cap`);
      for (const [path, page] of pages) {
        const dir = join(outDir, path);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, "index.html"), applyPage(template, path, page), "utf8");
      }
      console.log(`[prerender-head] wrote ${pages.size} pages`);
    },
  };
}
