import { beforeEach, describe, expect, it, vi } from "vitest";
import { ensureFlashDealDiscount } from "./flashDealDiscount";
import { getFlashDealState } from "./flashDeal";
import { storefrontApiRequest, updateCartDiscountCodes, type CartItem } from "./shopify";

vi.mock("./shopify", () => ({ storefrontApiRequest: vi.fn(), updateCartDiscountCodes: vi.fn() }));
const request = vi.mocked(storefrontApiRequest);
const update = vi.mocked(updateCartDiscountCodes);
function item(handle: string, title: string, quantity: number, amount: string): CartItem {
  return { product: { node: { handle } } as CartItem["product"], variantId: title, variantTitle: title, quantity, price: { amount, currencyCode: "USD" }, lineId: title, selectedOptions: [] };
}
const bags = item("lay-n-go-cosmo-20", "Black", 3, "29.95");
const pink = item("lay-n-go-nailspa-18", "What a Doll", 1, "19.95");
const initial = { data: { cart: { discountCodes: [{ code: "WELCOME", applicable: true }], lines: { edges: [] } } } };
const discounted = (amount: string) => ({ data: { cart: { lines: { edges: [{ node: { merchandise: { id: "What a Doll" }, discountAllocations: [{ discountedAmount: { amount } }] } }] } } } });
beforeEach(() => { vi.resetAllMocks(); request.mockResolvedValueOnce(initial); });
describe("pink NailSpa discount", () => {
  it("applies the gift code without discarding other codes and confirms all $19.95 is discounted", async () => {
    update.mockResolvedValue({ success: true, applicable: true });
    request.mockResolvedValueOnce(discounted("19.95"));
    await expect(ensureFlashDealDiscount("cart", [bags, pink])).resolves.toBeUndefined();
    expect(update).toHaveBeenCalledWith("cart", ["Flash Deal: Free Pink NailSpa", "WELCOME"]);
  });
  it("blocks checkout when Shopify rejects the gift code", async () => {
    update.mockResolvedValue({ success: true, applicable: false });
    request.mockResolvedValueOnce(discounted("0.00"));
    await expect(ensureFlashDealDiscount("cart", [bags, pink])).rejects.toThrow("Checkout has not opened");
  });
  it("accepts a confirmed automatic $19.95 gift discount when the supplied title is not a code", async () => {
    update.mockResolvedValue({ success: true, applicable: false });
    request.mockResolvedValueOnce(discounted("19.95"));
    await expect(ensureFlashDealDiscount("cart", [bags, pink])).resolves.toBeUndefined();
    expect(update).toHaveBeenLastCalledWith("cart", ["WELCOME"]);
  });
  it("blocks a partially discounted gift even when the code is applicable", async () => {
    update.mockResolvedValue({ success: true, applicable: true });
    request.mockResolvedValueOnce(discounted("1.00"));
    await expect(ensureFlashDealDiscount("cart", [bags, pink])).rejects.toThrow("Checkout has not opened");
  });
  it("removes only the gift code after a qualifying item is removed", async () => {
    request.mockReset();
    request.mockResolvedValue({ data: { cart: { discountCodes: [{ code: "Flash Deal: Free Pink NailSpa" }, { code: "WELCOME" }] } } });
    update.mockResolvedValue({ success: true, applicable: false });
    await ensureFlashDealDiscount("cart", [{ ...bags, quantity: 2 }, pink]);
    expect(update).toHaveBeenCalledWith("cart", ["WELCOME"]);
  });
  it("requires three paid units plus the additional pink gift", () => {
    expect(getFlashDealState([bags]).unlocked).toBe(true);
    expect(getFlashDealState([bags, pink]).savings).toBe(19.95);
    expect(getFlashDealState([{ ...bags, quantity: 2 }, pink]).freeApplied).toBe(false);
    expect(getFlashDealState([bags, { ...pink, variantTitle: "Violet Femme" }]).freeApplied).toBe(false);
  });
  it("refuses an expired Shopify cart", async () => {
    request.mockReset(); request.mockResolvedValue({ data: { cart: null } });
    await expect(ensureFlashDealDiscount("cart", [bags, pink])).rejects.toThrow("expired");
    expect(update).not.toHaveBeenCalled();
  });
});