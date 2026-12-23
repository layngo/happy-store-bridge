import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import { PRESS_YEAR_RANGES } from "@/lib/pressArchiveLayout";
import { gtinFromBarcode, productJsonLd } from "@/lib/siteSeo";
import { getProductDetailRows } from "@/lib/productDetails";

const base = { name: "Bag", description: "A bag", handle: "bag", images: [], currency: "USD" };

describe("product structured data", () => {
  it("adds a GTIN only when Shopify has a barcode", () => {
    const data = productJsonLd({
      ...base,
      variants: [
        { title: "Black", sku: "LNG-1", barcode: "856259007150", price: "29.95", available: true },
        { title: "Pink", sku: "LNG-2", barcode: null, price: "29.95", available: false },
      ],
    });
    const offers = data.offers as Array<Record<string, unknown>>;
    expect(data.brand).toEqual({ "@type": "Brand", name: "Lay-n-Go" });
    expect(data.sku).toBe("LNG-1");
    expect(offers[0].gtin).toBe("856259007150");
    expect(offers[1]).not.toHaveProperty("gtin");
    expect(offers[1].sku).toBe("LNG-2");
    expect(offers[1].availability).toBe("https://schema.org/OutOfStock");
  });

  it("rejects barcodes that are not GTINs", () => {
    expect(gtinFromBarcode("ABC123")).toBeUndefined();
    expect(gtinFromBarcode("")).toBeUndefined();
  });
});

describe("product details", () => {
  it("leaves out facts no source states", () => {
    const labels = getProductDetailRows("lay-n-go-large-60").map((r) => r.label);
    expect(labels).toContain("Size");
    expect(labels).not.toContain("Materials");
    expect(getProductDetailRows("unknown-product").map((r) => r.label)).toEqual(["How it works", "Shipping", "Returns"]);
  });
});

describe("sitemap generator", () => {
  const script = readFileSync("scripts/generate-sitemap.mjs", "utf8");
  it("lists every press sub-page", () => {
    for (const range of PRESS_YEAR_RANGES) expect(script).toContain(`"/pages/press/${range.id}"`);
    for (const slug of ["travel-lifestyle", "gifts-roundups", "business-entrepreneurship"])
      expect(script).toContain(`"/pages/press/category/${slug}"`);
  });
});
