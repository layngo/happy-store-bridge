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

  it("replaces old UTM values with new ones but keeps the first visit's page and referrer", () => {
    const first = "https://layngo.com/?utm_source=fb&utm_content=old&fbclid=F1";
    captureAttributionParams(first, "https://www.facebook.com/");
    const second = "https://layngo.com/shop?utm_source=google&utm_medium=cpc&gclid=G1";
    captureAttributionParams(second, "https://www.google.com/");
    const result = attrs();
    expect(result).toMatchObject({
      utm_source: "google",
      utm_medium: "cpc",
      gclid: "G1",
      fbclid: "F1",
      landing_page: first,
      landing_referrer: "https://www.facebook.com/",
    });
    expect(result.utm_content).toBeUndefined();
  });

  it("saves the first page and referrer even when the first visit has no tracked values", () => {
    captureAttributionParams("https://layngo.com/about-us", "https://www.google.com/");
    captureAttributionParams("https://layngo.com/?gclid=G1", "https://ads.example/");
    expect(attrs()).toMatchObject({
      gclid: "G1",
      landing_page: "https://layngo.com/about-us",
      landing_referrer: "https://www.google.com/",
    });
  });

  it("sends _fbp and _fbc from the cookies when they exist", () => {
    document.cookie = "_fbp=fb.1.1.2";
    document.cookie = "_fbc=fb.1.1.F1";
    expect(attrs()).toMatchObject({ _fbp: "fb.1.1.2", _fbc: "fb.1.1.F1" });
  });

  it("drops saved values after 30 days", () => {
    captureAttributionParams("https://layngo.com/?utm_source=fb", "");
    const stored = JSON.parse(localStorage.getItem("layngo_attribution_params")!);
    stored.savedAt = Date.now() - 31 * 24 * 60 * 60 * 1000;
    localStorage.setItem("layngo_attribution_params", JSON.stringify(stored));
    expect(attrs().utm_source).toBeUndefined();
  });
});
