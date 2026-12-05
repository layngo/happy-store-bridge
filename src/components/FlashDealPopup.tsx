import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { useFlashDeal } from "@/hooks/useFlashDeal";
import { fetchProductByHandle, type ShopifyProduct } from "@/lib/shopify";
import { FLASH_DEAL, FLASH_NOUN, FLASH_PET_CODE, FLASH_PET_HANDLE, FLASH_PET_TITLE, FLASH_PET_URL, FLASH_THRESHOLD, getFlashDealState } from "@/lib/flashDeal";
import { cn } from "@/lib/utils";
import { ensureFlashDealDiscount } from "@/lib/flashDealDiscount";

async function copyCode() {
  try {
    await navigator.clipboard.writeText(FLASH_PET_CODE);
    return true;
  } catch {
    return false;
  }
}

export function FlashDealPopup() {
  const { paidCount, freeApplied } = useFlashDeal();
  const addItem = useCartStore((s) => s.addItem);
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState<ShopifyProduct["node"] | null>(null);
  const [variantIdx, setVariantIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const prevCount = useRef<number | null>(null);

  // Open only when non-pet quantity crosses from under 3 to 3+ (not on refresh).
  useEffect(() => {
    const hydrated = useCartStore.persist?.hasHydrated?.() ?? true;
    if (!hydrated) return;
    if (prevCount.current === null) {
      prevCount.current = paidCount;
      return;
    }
    if (prevCount.current < FLASH_THRESHOLD && paidCount >= FLASH_THRESHOLD) setOpen(true);
    prevCount.current = paidCount;
  }, [paidCount]);

  useEffect(() => {
    if (!open || product) return;
    fetchProductByHandle(FLASH_PET_HANDLE).then(setProduct).catch(console.error);
  }, [open, product]);

  const variants = (product?.variants.edges.map((e) => e.node) ?? []).filter(
    (v) => !FLASH_DEAL.variantTitles || FLASH_DEAL.variantTitles.includes(v.title),
  );
  const variant = variants[variantIdx];
  const image = variant?.image?.url ?? product?.images.edges[0]?.node.url;

  const handleCopy = async () => {
    if (await copyCode()) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      if (!freeApplied && product && variant) {
        const added = await addItem({
          product: { node: product },
          variantId: variant.id,
          variantTitle: variant.title,
          price: variant.price,
          quantity: 1,
          selectedOptions: variant.selectedOptions,
        });
        if (!added) throw new Error("Your gift was not added. Please try again.");
      }
      const { cartId, items } = useCartStore.getState();
      if (!cartId || !getFlashDealState(items).freeApplied) throw new Error("Add three qualifying items before claiming your gift.");
      await ensureFlashDealDiscount(cartId, items);
      toast.success(`Free ${FLASH_NOUN} claimed`, { description: "Your discount has been applied." });
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn't apply your gift discount. Please try again.");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="z-[200] max-w-md rounded-2xl p-6 sm:p-8">
        <DialogTitle className="brand-display text-center text-2xl leading-tight sm:text-3xl">
          Congrats!<br />
          <span className="whitespace-nowrap">You won a free {FLASH_NOUN}</span>
        </DialogTitle>
        <DialogDescription className="text-center text-lg font-semibold leading-snug text-foreground sm:text-xl">
          {variants.length > 1 ? (
            <>
              Choose your color below and
              <br />
            </>
          ) : null}
          <span className="whitespace-nowrap">{variants.length > 1 ? `claim your free ${FLASH_NOUN}!` : `Claim Your Free ${FLASH_DEAL.adjective ? FLASH_DEAL.adjective[0].toUpperCase() + FLASH_DEAL.adjective.slice(1) + " " : ""}${FLASH_NOUN} Below!`}</span>
        </DialogDescription>

        <div className="mx-auto aspect-square w-48 overflow-hidden rounded-xl bg-muted">
          {image ? <img src={image} alt={FLASH_PET_TITLE} className="h-full w-full object-contain" /> : null}
        </div>

        {variants.length > 1 ? (
        <Link
          to={FLASH_PET_URL}
          onClick={() => setOpen(false)}
          className="text-center font-heading font-semibold underline underline-offset-2"
        >
          {FLASH_PET_TITLE}
        </Link>
        ) : null}

        {variants.length > 1 ? (
          <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Color">
            {variants.map((v, i) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={i === variantIdx}
                disabled={!v.availableForSale}
                onClick={() => setVariantIdx(i)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-40",
                  i === variantIdx ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground",
                )}
              >
                {v.title}
              </button>
            ))}
          </div>
        ) : null}

        <p className="text-center text-sm font-medium text-muted-foreground">
          No code needed. Your discount will apply
          <br />
          <span className="whitespace-nowrap">automatically at checkout.</span>
        </p>

        <Button className="h-12 w-full rounded-full text-base font-semibold" onClick={handleClaim} disabled={claiming || !variant?.availableForSale}>
          Click Here to Claim Your Free {FLASH_NOUN === "pet bed" ? "Pet Bed" : FLASH_NOUN}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="-mt-2 w-full rounded-full text-sm text-muted-foreground hover:text-foreground"
          onClick={() => setOpen(false)}
        >
          No thanks
        </Button>
      </DialogContent>
    </Dialog>
  );
}
