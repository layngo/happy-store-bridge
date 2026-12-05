import { beforeEach, expect, it, vi } from "vitest";
import { useCartStore } from "./cartStore";
import { addLineToShopifyCart, createShopifyCart, type CartItem } from "@/lib/shopify";
vi.mock("@/lib/shopify", () => ({
  createShopifyCart: vi.fn(), addLineToShopifyCart: vi.fn(), updateShopifyCartLine: vi.fn(),
  removeLineFromShopifyCart: vi.fn(), updateCartGiftMessage: vi.fn(), storefrontApiRequest: vi.fn(), CART_QUERY: "",
}));
const gift = { product: { node: { handle: "lay-n-go-nailspa-18" } }, variantId: "pink", variantTitle: "What a Doll", quantity: 1, price: { amount: "19.95", currencyCode: "USD" }, selectedOptions: [] } as Omit<CartItem, "lineId">;
beforeEach(() => { vi.resetAllMocks(); useCartStore.getState().clearCart(); });
it("returns confirmed success only after Shopify creates the gift line", async () => {
  vi.mocked(createShopifyCart).mockResolvedValue({ cartId: "cart", checkoutUrl: "https://checkout.layngo.com/checkout", lineId: "line" });
  expect(await useCartStore.getState().addItem(gift)).toBe(true);
  expect(useCartStore.getState().items[0].lineId).toBe("line");
});
it("does not confirm a rejected gift addition", async () => {
  vi.mocked(createShopifyCart).mockResolvedValue(null);
  expect(await useCartStore.getState().addItem(gift)).toBe(false);
  expect(useCartStore.getState().items).toHaveLength(0);
});
it("does not confirm a gift added to an expired saved cart", async () => {
  useCartStore.setState({ cartId: "expired" });
  vi.mocked(addLineToShopifyCart).mockResolvedValue({ success: false, cartNotFound: true });
  expect(await useCartStore.getState().addItem(gift)).toBe(false);
  expect(useCartStore.getState().cartId).toBeNull();
});