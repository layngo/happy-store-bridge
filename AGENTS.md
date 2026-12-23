# Project rules

- Temporary welcome notices are scheduled through SeasonalWelcomePopup with explicit New York date boundaries; retain the original welcome component so it restores automatically without changing gift-claim behavior.

- Gift messages are saved to the Shopify cart as both the cart note and cart attributes (`Gift order`, `Gift message`), and saved again right before checkout opens; Shopify hosts checkout, so the cart is the only place the storefront can attach order details.
- Per-page head tags, JSON-LD and a visually hidden H1 + text block inside #root are baked into dist/<route>/index.html at build time by plugins/vite-plugin-prerender-head.ts (products and collections from Shopify), because the SPA has no SSR and non-JS readers only get the first HTML; keep its route list in step with the sitemap generator, and keep data-rh="true" on index.html head tags so Helmet replaces them instead of duplicating.
- Product FAQ copy, product facts and static page titles live in src/lib (productFaqs.ts, productDetails.ts, staticPageSeo.ts) with no React imports, so the page and the build-time writer share one source; product facts restate Shopify or existing site copy only.
- Blog articles are authored in src/lib/blogPosts.json and validated by src/lib/blog.ts; both page rendering and build-time HTML use this source, and the sitemap reads the same records to keep published URLs in sync. Preserve article text verbatim and add related products separately; the HTML writer caps output at 5,000 pages to stay below hosting limits.
- Flash deal gift item is chosen by ACTIVE_FLASH_DEAL in src/lib/flashDeal.ts (configs in FLASH_DEALS); switch deals there so all bar/popup/cart copy follows, since the owner swaps promos back and forth.
- Apply and verify flash-gift codes through flashDealDiscount on claim and before either checkout entry; preserve other codes, remove rejected titles and require Shopify's code or automatic gift-line allocation to cover one unit so local FREE labels cannot authorize a charged checkout.
- Cart addItem returns Shopify-confirmed success; all callers must gate confirmations and add-to-cart tracking on it to avoid claiming rejected or expired-cart additions succeeded.

- Product-photo branding edits are display-only CDN replacements resolved by src/lib/productPhoto.ts in product image renderers; never apply that resolver to customer reviews or mutate catalog/cart data.
