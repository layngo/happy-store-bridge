import type { CartItem } from "@/lib/shopify";
import { isNailspa18Product, resolveNailspa18SwatchDef } from "@/components/Nailspa18ColorSelector";

/** Thumbnail for a cart line that matches the chosen color, not just the product's first photo. */
export function getCartLineImage(item: CartItem): { url: string; altText: string | null } | undefined {
  const node = item.product?.node;
  if (!node) return undefined;
  const color = item.selectedOptions?.find((o) => /colou?r/i.test(o.name))?.value ?? item.variantTitle;
  if (isNailspa18Product(node.handle) && color) {
    const def = resolveNailspa18SwatchDef(color);
    if (def) return { url: def.bagImageUrl, altText: `${node.title} - ${color}` };
  }
  const variant = node.variants?.edges?.find((e) => e.node.id === item.variantId)?.node as
    | { image?: { url: string; altText?: string | null } | null }
    | undefined;
  if (variant?.image?.url) return { url: variant.image.url, altText: variant.image.altText ?? null };
  return node.images?.edges?.[0]?.node;
}
