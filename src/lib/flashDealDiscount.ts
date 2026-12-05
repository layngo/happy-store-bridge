import { FLASH_DEAL, getFlashDealState, isFlashPetItem } from "@/lib/flashDeal";
import { storefrontApiRequest, updateCartDiscountCodes, type CartItem } from "@/lib/shopify";

const DISCOUNT_CART_QUERY = `
  query FlashDiscountCart($id: ID!) {
    cart(id: $id) {
      discountCodes { code applicable }
      lines(first: 100) { edges { node {
        merchandise { ... on ProductVariant { id } }
        discountAllocations { discountedAmount { amount } }
      } } }
    }
  }
`;

/** Preserve other codes, then require Shopify to confirm one full gift unit is discounted. */
export async function ensureFlashDealDiscount(cartId: string, items: CartItem[]): Promise<void> {
  if (!FLASH_DEAL.applyCode) return;
  const eligible = getFlashDealState(items).freeApplied;
  const before = await storefrontApiRequest(DISCOUNT_CART_QUERY, { id: cartId });
  const cart = before?.data?.cart;
  if (!cart) throw new Error("Your cart has expired. Please add your items again.");
  const otherCodes = (cart.discountCodes as Array<{ code: string }> ?? [])
    .map(({ code }) => code)
    .filter((code) => code.toUpperCase() !== FLASH_DEAL.code.toUpperCase());
  if (!eligible) {
    if (otherCodes.length !== cart.discountCodes.length) {
      const result = await updateCartDiscountCodes(cartId, otherCodes);
      if (!result.success) throw new Error("We couldn't update your discount. Please try again.");
    }
    return;
  }
  const failure = `We couldn't confirm your free ${FLASH_DEAL.noun} discount. Checkout has not opened. Please try again or contact info@layngo.com.`;
  const applied = await updateCartDiscountCodes(cartId, [FLASH_DEAL.code, ...otherCodes]);
  if (!applied.success) throw new Error(failure);
  // Shopify automatic discounts have titles, not usable codes. Remove an unaccepted
  // title, then accept the automatic offer only when its actual gift allocation is full.
  if (!applied.applicable) {
    const cleaned = await updateCartDiscountCodes(cartId, otherCodes);
    if (!cleaned.success) throw new Error(failure);
  }
  const after = await storefrontApiRequest(DISCOUNT_CART_QUERY, { id: cartId });
  const gift = items.find(isFlashPetItem);
  const lines: Array<{ node: { merchandise: { id: string }; discountAllocations: Array<{ discountedAmount: { amount: string } }> } }> = after?.data?.cart?.lines?.edges ?? [];
  const line = lines.find(({ node }) => node.merchandise.id === gift?.variantId)?.node;
  const discounted = line?.discountAllocations.reduce((sum, allocation) => sum + Number(allocation.discountedAmount.amount), 0) ?? 0;
  if (!gift || discounted + 0.001 < Number(gift.price.amount)) throw new Error(failure);
}