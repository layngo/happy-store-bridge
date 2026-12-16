import { decorateCheckoutUrlWithGaLinker } from "@/lib/gaLinker";
import {
  captureAttributionParams,
  getAttributionAttributes,
  getAttributionParams,
  CHECKOUT_URL_KEYS,
} from "@/lib/attribution";
import { giftAttributes, updateCartAttributes } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { ensureFlashDealDiscount } from "@/lib/flashDealDiscount";
import { toast } from "sonner";

export { captureAttributionParams };

/** True when this page is inside another site's iframe (e.g. Lovable preview). */
export function isEmbeddedInFrame(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/** Append saved utm_* / fbclid / gclid onto the Shopify checkout URL. */
export function withAttributionParams(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    const params = getAttributionParams();
    for (const key of CHECKOUT_URL_KEYS) {
      if (params[key]) url.searchParams.set(key, params[key]);
    }
    url.searchParams.delete("preview_theme_id");
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

/** Write attribution + _fbp/_fbc (and gift details) to the Shopify cart attributes. */
async function saveAttributionToCart(): Promise<void> {
  const { cartId, isGift, giftMessage } = useCartStore.getState();
  if (!cartId) return;
  const attributes = [
    ...giftAttributes(isGift ? giftMessage : ""),
    ...getAttributionAttributes(),
  ];
  await updateCartAttributes(cartId, attributes);
}

/**
 * Send the buyer to Shopify hosted checkout (checkout.layngo.com) in the same tab.
 * Inside an iframe (Lovable preview) Shopify refuses to load, so open a new tab there only.
 */
export async function navigateToCheckout(checkoutUrl: string): Promise<boolean> {
  const { cartId, items } = useCartStore.getState();
  if (!cartId) return false;
  try {
    await ensureFlashDealDiscount(cartId, items);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : "We couldn't confirm your discount. Please try again.");
    return false;
  }
  await saveAttributionToCart();
  const linkedUrl = await decorateCheckoutUrlWithGaLinker(withAttributionParams(checkoutUrl));
  if (isEmbeddedInFrame()) {
    window.open(linkedUrl, "_blank", "noopener,noreferrer");
    return true;
  }
  window.location.assign(linkedUrl);
  return true;
}
