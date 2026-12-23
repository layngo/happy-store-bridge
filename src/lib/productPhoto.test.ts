import { describe, expect, it } from "vitest";
import { productPhoto } from "./productPhoto";
import shower from "@/assets/product-labels-m4.webp.asset.json";
import leopard from "@/assets/product-labels-v37.webp.asset.json";

describe("product photo replacements", () => {
  it("uses the edited shower photograph on any storefront host", () => {
    expect(productPhoto("https://layngo.com/cosmo-pdp/gallery/01.png")).toBe(shower.url);
    expect(productPhoto("/cosmo-pdp/gallery/01.png")).toBe(shower.url);
  });
  it("uses the softened leopard photo despite a catalog cache version change", () => {
    expect(productPhoto("https://cdn.shopify.com/s/files/1/0531/5369/3877/products/lay-n-go-cosmo-deluxe-22cosmo-deluxe-22lay-n-golayngo-new-28937668.jpg?v=999")).toBe(leopard.url);
  });
  it("leaves customer review photographs unchanged", () => {
    const review = "/products/lay-n-go-cosmo-20/reviews/best-travel-1.jpg";
    expect(productPhoto(review)).toBe(review);
  });
  it("leaves unlisted photographs and Lay-n-Go logos unchanged", () => {
    for (const src of ["/products/cosmo-mini-16-crossmarks-hero-v2.png", "/logo.svg"]) {
      expect(productPhoto(src)).toBe(src);
    }
  });
});
