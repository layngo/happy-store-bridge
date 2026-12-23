/**
 * Plain product facts shown in the "Product details" section and written into
 * the first HTML. Every line restates the Shopify description or FAQ/policy
 * copy already on the site; a field is left out when no source states it.
 */
import { HOW_IT_WORKS_FAQ_ANSWER, RETURN_POLICY_FAQ_ANSWER, SHIPPING_FAQ_ANSWER } from "@/lib/productFaqs";

export type ProductFacts = {
  size?: string;
  materials?: string;
  features?: string;
  whoFor?: string;
  care?: string;
};

const COSMO_WHO_FOR = "Daily makeup routines at home, at the gym, in the office or when traveling.";
const DEFENDER_FEATURES =
  "Interior storage pockets, a cord lock, an external drawstring pocket with a Velcro® patch for unit ID (patch not included) and a convenient carrying handle.";
const DEFENDER_WHO_FOR =
  "Service members packing personal essentials for deployments, and anyone who needs organization, storage and a clean, dry work surface.";

export const PRODUCT_FACTS: Record<string, ProductFacts> = {
  "lay-n-go-cosmo-20": {
    size: '20"',
    materials: "Durable water-resistant fabric.",
    features: "Raised lip, zippered storage pocket, elastic brush holder and a convenient handle.",
    whoFor: COSMO_WHO_FOR,
    care: "Machine washable and wipeable.",
  },
  "lay-n-go-cosmo-deluxe-22": {
    size: '22"',
    materials: "Durable water-resistant fabric.",
    features: "Deluxe size surface with a raised lip, zippered storage pocket, elastic brush holder and a convenient handle.",
    whoFor: COSMO_WHO_FOR,
    care: "Machine washable and wipeable.",
  },
  "cosmo-16-mini": {
    size: '16"',
    materials: "Durable water-resistant fabric.",
    features: "Raised lip, zippered storage pocket and a convenient wrist handle.",
    whoFor: COSMO_WHO_FOR,
    care: "Machine washable and wipeable.",
  },
  "lay-n-go-nailspa-18": {
    size: '18"',
    materials: "Water-resistant fabric.",
    features:
      "Eight elastic mesh pockets for polishes, a large circular center for tools and accessories, a raised lip and a convenient handle.",
    whoFor: "Manicures and nail touch-ups at home, on the road or in the office.",
    care: "Machine washable and wipeable. Spilled polish cleans off with polish remover.",
  },
  "lay-n-go-large-60": {
    size: '60" in diameter',
    features: "Raised lip, 4 mesh pockets for special pieces and a wide strap to carry, hang and store.",
    whoFor: "Play with Lego® and other small toy pieces, with quick clean-up.",
    care: "Machine washable.",
  },
  "lay-n-go-lifestyle-44": {
    size: '44" in diameter',
    materials: "Additional purple inner rip-stop liner.",
    features:
      "Backpack straps, an extra handle between the straps for hanging or carrying, four mesh velcroed interior pockets and a raised lip.",
    whoFor: "Hours of play with toys at home or on the go; it carries as a backpack.",
    care: "Machine washable.",
  },
  "lay-n-go-lite-18": {
    size: '18" in diameter, including the cord channel edge',
    features: "Raised lip, convenient handle and reversible play mat color.",
    whoFor: "Taking small toys on an airplane, in a car or to a restaurant; a personal play space for one child.",
    care: "Machine washable.",
  },
  "lay-n-go-traveler-20": {
    size: '20" in diameter',
    features: "Raised lip, an inside pocket for small items, a zippered storage pocket and a convenient handle.",
    whoFor: "Men's toiletries and bath basics at home, on the road or in the gym.",
    care: "Machine washable.",
  },
  "lay-n-go-travel-dog-bed-44": {
    size: '44"',
    materials: "Quilted, fleece-lined mat.",
    features:
      "Folds into a bag that carries bowls, food, toys and treats. The oversized zippered outside pocket fits a large retractable leash, keys or phone.",
    whoFor:
      "Dogs at home, in the car, on vacation or at an outdoor restaurant. It can also protect a car seat or sofa cushion.",
    care: "Machine washable.",
  },
  "lay-n-go-tactical-bag-20": {
    size: '20"',
    materials: "Washable, durable textiles.",
    features: DEFENDER_FEATURES,
    whoFor: DEFENDER_WHO_FOR,
    care: "Washable.",
  },
  "lay-n-go-defender-mini-16": {
    size: '16"',
    materials: "Washable, durable textiles.",
    features: DEFENDER_FEATURES,
    whoFor: DEFENDER_WHO_FOR,
    care: "Washable.",
  },
};

export type ProductDetailRow = { label: string; value: string };

/** Rows for one product, in display order; rows without a stated fact are skipped. */
export function getProductDetailRows(handle: string): ProductDetailRow[] {
  const facts = PRODUCT_FACTS[handle.toLowerCase()] ?? {};
  const rows: Array<[string, string | undefined]> = [
    ["Size", facts.size],
    ["Materials", facts.materials],
    ["Features", facts.features],
    ["How it works", HOW_IT_WORKS_FAQ_ANSWER],
    ["Who it's for", facts.whoFor],
    ["Care", facts.care],
    ["Shipping", SHIPPING_FAQ_ANSWER],
    ["Returns", RETURN_POLICY_FAQ_ANSWER],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1])).map(([label, value]) => ({ label, value }));
}
