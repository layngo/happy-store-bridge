# Project rules

- Temporary welcome notices are scheduled through SeasonalWelcomePopup with explicit New York date boundaries; retain the original welcome component so it restores automatically without changing gift-claim behavior.

- Gift messages are saved to the Shopify cart as both the cart note and cart attributes (`Gift order`, `Gift message`), and saved again right before checkout opens; Shopify hosts checkout, so the cart is the only place the storefront can attach order details.
- Per-page title/description/canonical/og tags are baked into dist/<route>/index.html at build time by plugins/vite-plugin-prerender-head.ts (products and collections from Shopify), because the SPA has no SSR and crawlers read the first HTML; keep its route list in step with the sitemap generator.
- Flash deal gift item is chosen by ACTIVE_FLASH_DEAL in src/lib/flashDeal.ts (configs in FLASH_DEALS); switch deals there so all bar/popup/cart copy follows, since the owner swaps promos back and forth.
- Apply and verify flash-gift codes through flashDealDiscount on claim and before either checkout entry; preserve other codes, remove rejected titles and require Shopify's code or automatic gift-line allocation to cover one unit so local FREE labels cannot authorize a charged checkout.
- Cart addItem returns Shopify-confirmed success; all callers must gate confirmations and add-to-cart tracking on it to avoid claiming rejected or expired-cart additions succeeded.
