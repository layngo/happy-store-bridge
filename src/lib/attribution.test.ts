import { beforeEach, describe, expect, it } from "vitest";
import { captureAttributionParams, getAttributionAttributes } from "./attribution";

const attrs = () => Object.fromEntries(getAttributionAttributes().map((a) => [a.key, a.value]));

describe("attribution capture", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  it("saves UTM values, click IDs, landing page and referrer as cart attributes", () => {
    const landing =
      "https://layngo.com/product/x?utm_source=fb&utm_medium=paid&utm_campaign=c1&utm_content=a&utm_term=t&fbclid=F1&ttclid=T1";
    captureAttributionParams(landing, "https://www.facebook.com/");
    expect(attrs()).toMatchObject({
      utm_source: "fb",
      utm_medium: "paid",
      utm_campaign: "c1",
      utm_content: "a",
      utm_term: "t",
      fbclid: "F1",
      ttclid: "T1",
      landing_page: landing,
      landing_referrer: "https://www.facebook.com/",
    });
  });

  it("keeps the first landing page when a later page has no tracked values", () => {
    captureAttributionParams("https://layngo.com/?utm_source=fb", "https://www.facebook.com/");
    captureAttributionParams("https://layngo.com/cart", "");
    expect(attrs()).toMatchObject({
      utm_source: "fb",
      landing_page: "https://layngo.com/?utm_source=fb",
      landing_referrer: "https://www.facebook.com/",
    });
  });

  it("replaces the old UTM values when the shopper arrives again with new ones", () => {
    captureAttributionParams("https://layngo.com/?utm_source=fb&utm_content=old&fbclid=F1", "https://www.facebook.com/");
    const second = "https://layngo.com/shop?utm_source=google&utm_medium=cpc&gclid=G1";
    captureAttributionParams(second, "https://www.google.com/");
    const result = attrs();
    expect(result).toMatchObject({
      utm_source: "google",
      utm_medium: "cpc",
      gclid: "G1",
      fbclid: "F1",
      landing_page: second,
      landing_referrer: "https://www.google.com/",
    });
    expect(result.utm_content).toBeUndefined();
  });

  it("drops saved values after 30 days", () => {
    captureAttributionParams("https://layngo.com/?utm_source=fb", "");
    const stored = JSON.parse(localStorage.getItem("layngo_attribution_params")!);
    stored.savedAt = Date.now() - 31 * 24 * 60 * 60 * 1000;
    localStorage.setItem("layngo_attribution_params", JSON.stringify(stored));
    expect(attrs().utm_source).toBeUndefined();
  });
});
