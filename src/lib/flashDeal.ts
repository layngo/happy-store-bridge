import type { CartItem } from "@/lib/shopify";

/**
 * Sitewide flash deal: buy any 3 items, get one free gift item.
 * To switch deals, change ACTIVE_FLASH_DEAL below ("nailspa" or "petBed").
 */
export interface FlashDealConfig {
  handle: string;
  title: string;
  /** Short name used in copy, e.g. "pet bed". */
  noun: string;
  /** Only these variant titles are offered (null = all colors). */
  variantTitles: string[] | null;
  code: string;
  /** Pet bed uses Shopify's automatic discount; NailSpa explicitly applies a code. */
  applyCode: boolean;
  /** Optional color word for the opening bar copy, e.g. "pink". */
  adjective?: string;
}

export const FLASH_DEALS = {
  petBed: {
    handle: "lay-n-go-travel-dog-bed-44",
    title: 'Lay-n-Go Travel Dog Bed (44")',
    noun: "pet bed",
    variantTitles: null,
    code: "FLASH-PET",
    applyCode: false,
  },
  nailspa: {
    handle: "lay-n-go-nailspa-18",
    title: 'Lay-n-Go NailSpa (18")',
    noun: "NailSpa",
    variantTitles: ["What a Doll"],
    code: "Flash Deal: Free Pink NailSpa",
    applyCode: true,
    adjective: "pink",
  },
} satisfies Record<string, FlashDealConfig>;

export const ACTIVE_FLASH_DEAL: keyof typeof FLASH_DEALS = "nailspa";
export const FLASH_DEAL: FlashDealConfig = FLASH_DEALS[ACTIVE_FLASH_DEAL];

export const FLASH_PET_HANDLE = FLASH_DEAL.handle;
export const FLASH_PET_CODE = FLASH_DEAL.code;
export const FLASH_PET_URL =
  FLASH_DEAL.variantTitles?.length === 1
    ? `/product/${FLASH_PET_HANDLE}?color=${encodeURIComponent(FLASH_DEAL.variantTitles[0])}`
    : `/product/${FLASH_PET_HANDLE}`;
export const FLASH_PET_TITLE = FLASH_DEAL.title;
export const FLASH_NOUN = FLASH_DEAL.noun;
export const FLASH_THRESHOLD = 3;

export function isFlashPetHandle(handle: string | undefined | null): boolean {
  return (handle ?? "").toLowerCase() === FLASH_PET_HANDLE;
}

export function isFlashPetItem(item: CartItem): boolean {
  if (!isFlashPetHandle(item.product?.node?.handle)) return false;
  const allowed = FLASH_DEAL.variantTitles;
  return !allowed || allowed.includes(item.variantTitle);
}

export interface FlashDealState {
  /** All items in the cart, pet beds included. */
  paidCount: number;
  petQty: number;
  /** 3+ items of anything: shopper earned a free pet bed. */
  unlocked: boolean;
  /** A pet bed beyond the 3 qualifying items is in the cart, so one is free. */
  freeApplied: boolean;
  remaining: number;
  /** Dollar value of the one free bed (0 when not applied). */
  savings: number;
}

export function getFlashDealState(items: CartItem[]): FlashDealState {
  let total = 0;
  let petQty = 0;
  let petUnit = 0;
  for (const item of items) {
    total += item.quantity;
    if (isFlashPetItem(item)) {
      petQty += item.quantity;
      petUnit = parseFloat(item.price.amount) || petUnit;
    }
  }
  const unlocked = total >= FLASH_THRESHOLD;
  const freeApplied = petQty > 0 && total - 1 >= FLASH_THRESHOLD;
  return {
    paidCount: total,
    petQty,
    unlocked,
    freeApplied,
    remaining: Math.max(0, FLASH_THRESHOLD - total),
    savings: freeApplied ? petUnit : 0,
  };
}

/** Free quantity on a given cart line (only the first pet line gets the free unit). */
export function getFreeQtyForItem(item: CartItem, items: CartItem[], state: FlashDealState): number {
  if (!state.freeApplied || !isFlashPetItem(item)) return 0;
  const firstPet = items.find(isFlashPetItem);
  return firstPet?.variantId === item.variantId ? 1 : 0;
}
