# Make layngo.com readable by search engines and AI assistants

## Step 1: Audit results (nothing changed)

**How the site is built.** Client-rendered React on Vite, not server-rendered. A build step already writes each page's own title, description, canonical and share tags into the first HTML. Everything else (headings, product text, FAQ, structured data) only appears after JavaScript runs. Google and the verified search crawlers get the rendered page from the host, but an assistant opening a link for a user (ChatGPT-User, Claude-User) gets an empty page body.

**robots.txt** (live, 200). Allows everything. Names Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, PerplexityBot and 15 others. Claude-SearchBot and Claude-User are not named (they are still allowed by the catch-all rule). Sitemap link is present and uses https://layngo.com.

**sitemap.xml** (live, 200). 32 addresses, all on https://layngo.com: 15 fixed pages, 6 collections, all 11 Shopify products. Problems: it lists the search page, lists `/pages/contact#wholesale` (not a real separate page), and leaves out the privacy policy and the press sub-pages.

**Product addresses.** Products live at `/product/{shopify-handle}`, not `/products/`. `/products/{handle}` forwards to `/product/{handle}` in the browser only; to a crawler it returns the homepage title and a homepage canonical.

**Titles, descriptions, canonicals, H1s**

| Page | Problem |
| --- | --- |
| All 31 sitemap pages | Unique title, description and canonical in first HTML. No H1 or text in first HTML (JavaScript only). |
| Every page, after JavaScript | Two canonical tags. On built pages both match; on pages without a built head (below) one points to the homepage. |
| `/shop/cosmetic-bags` and `/collections/cosmetic-bags` | Same title "Cosmetic Bags: Lay-n-Go" and same H1. |
| `/policies/terms-of-service` and `/policies/privacy-policy` | Same page shown at both; same H1 and same title after JavaScript. |
| `/pages/press`, `/pages/contact` | Title in first HTML ("Press", "Contact Us") differs from the title after JavaScript ("FEATURED PRESS", "Contact"). |
| Press category and year pages, `/cart`, `/products/...`, unknown addresses | First HTML carries the homepage title, description and canonical. Unknown addresses answer 200 instead of 404. |
| `/pages/about-us` | No H1 found when I opened it in a browser, although one exists in the code. |
| All other pages checked | Exactly one H1. |

**Structured data.** Exists, but only after JavaScript: Organization and WebSite on every page; Product, Breadcrumb and FAQ on product pages; item lists on the home, collections and collection pages. Product data gaps: "SKU" is Shopify's internal variant number, not your real SKU; no GTIN; only one offer although products have several colors.

**What Shopify holds.** All 11 products have a SKU on every variant. Barcodes exist on every variant except 7 of the 31 Cosmo (20") variants. Descriptions cover size and cleaning for most products. No description states materials or weight; the Defender Tactical (20") description states no size.

**Blog.** The site has no blog pages, and the store connection is not permitted to read Shopify blog posts.

**Also found.** `llms.txt` and `ai.txt` still point at www.layngo.com.

## Step 2: Plan

1. **robots.txt.** Add named allow rules for Claude-SearchBot and Claude-User. Leave every other rule and the sitemap link as they are.
2. **sitemap.xml.** Keep all products and collections. Add the press category and year pages. Remove the search page and the `#wholesale` entry. Privacy policy: see item 3. No blog entries, because no blog exists.
3. **Every page: head and H1.**
   - One canonical tag per page instead of two.
   - Different titles for `/shop/cosmetic-bags` and `/collections/cosmetic-bags`.
   - `/policies/privacy-policy` points its canonical at `/policies/terms-of-service`, since both show the same page.
   - Same title before and after JavaScript on Press and Contact.
   - Built heads for the press category and year pages; `/cart` and unknown addresses marked "do not index" in first HTML.
   - Put each page's H1 and main text into the first HTML so readers without JavaScript see real content. The visible site does not change.
   - Fix the missing About Us H1.
4. **Product structured data.** Use the real Shopify SKU, add GTIN only where Shopify has a barcode, list one offer per variant with its own price and availability, brand "Lay-n-Go". Written into the first HTML at publish time from Shopify, and refreshed live in the browser as now.
5. **Product page text.** Add one plain "Product details" section per product, in the page's existing style: dimensions, how it works, who it's for, care, shipping, returns. Wording comes only from the Shopify description and the FAQ and policy text already on the site. The existing FAQs stay. A line is left out where no source states the fact.
6. **Blog posts.** Nothing to build. On hold until you supply posts.
7. **Redirects.** No product address changes, so none needed. I recommend keeping `/product/...`: those addresses are the ones ranking and in Search Console.
8. **llms.txt and ai.txt.** Switch links from www.layngo.com to layngo.com.

Not touched: Meta Pixel 317484505801181, route tracking, the checkout redirect and its `_gl`, `fbclid`, `utm_*` forwarding, page design.

## What I need from you

- Materials for every product (no source states them).
- Dimensions for the Defender Tactical (20") beyond the name.
- Barcodes for the 7 Cosmo (20") variants that have none, if they should carry a GTIN.
- Blog posts, if you want a blog: the text, or permission for the store connection to read Shopify blog content.

## Limits to know about

- Prices and stock in the first HTML are a snapshot from the last publish; the live page always shows current Shopify values. A price change in Shopify needs a publish to update the snapshot.
- Unknown addresses will still answer 200 rather than 404; the host decides that, not the site code.
- Full server rendering would remove both limits. It is optional: type "/" in chat and choose "Migrate to TanStack Start" ([what the upgrade gives you](https://lovable.dev/blog/building-apps-using-tanstack-start)).

## Technical details

- `public/robots.txt`: two new user-agent blocks.
- `scripts/generate-sitemap.mjs`: drop `/search` and the fragment entry; add press sub-routes from `src/data/pressArchive.ts` / `src/lib/pressArchiveLayout.ts`.
- `plugins/vite-plugin-prerender-head.ts`: extend the Shopify query (variants: sku, barcode, price, availableForSale; images); inject JSON-LD and a static `<h1>` + text block inside `#root` (replaced when React mounts); add press sub-routes; write noindex heads for `/cart`; keep the route list in step with the sitemap generator. Bump its API version to match `src/lib/shopify.ts`.
- `index.html`: mark the static canonical and og tags with `data-rh="true"` so Helmet replaces them instead of adding a second set.
- `src/lib/siteSeo.ts` `productJsonLd`: real SKU, optional `gtin`, per-variant `offers`; shared by the plugin and `ProductDetail.tsx`. Add sku/barcode to the product query in `src/lib/shopify.ts`.
- `src/pages/ProductDetail.tsx`: new details section fed by a small per-handle facts module; existing `FAQPage` data kept as is.
- `src/lib/staticPageSeo.ts`, `CosmeticBagsV2.tsx`, `TermsAndPrivacy.tsx`, `Press.tsx`, `Contact.tsx`, `AboutUs.tsx`: title, canonical and H1 fixes.
- Verification after build: read the built HTML for each route (title, canonical count, H1, JSON-LD parse), open the sitemap, and run the browser check again. A verification list per item goes in the final message.
