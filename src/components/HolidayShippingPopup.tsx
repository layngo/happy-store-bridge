import { useEffect, useState } from "react";
import { Truck, CalendarClock, Tag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { HOLIDAY_SHIPPING_RULES } from "@/lib/holidayShipping";
import "./HolidayShippingPopup.css";

const SEEN_KEY = "layngo_holiday_shipping_2026_seen";

export function HolidayShippingPopup({ lateDecember = false }: { lateDecember?: boolean }) {
  const seenKey = lateDecember ? "layngo_late_december_christmas_2026_seen" : SEEN_KEY;
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem(seenKey)) return; } catch { /* Storage is optional. */ }
    const timer = window.setTimeout(() => setOpen(true), 600);
    return () => window.clearTimeout(timer);
  }, [seenKey]);

  const dismiss = () => {
    try { sessionStorage.setItem(seenKey, "1"); } catch { /* Still allow closing. */ }
    setOpen(false);
  };
  const { expedited, notGuaranteed } = HOLIDAY_SHIPPING_RULES;

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) dismiss(); }}>
      <DialogContent className="holiday-shipping-popup w-[calc(100%-2rem)] max-w-[480px] max-h-[90dvh] gap-0 overflow-y-auto rounded-lg border p-0 sm:rounded-lg motion-reduce:animate-none [&>button]:right-3 [&>button]:top-3 [&>button]:p-2">
        <div className="holiday-shipping-header relative px-6 pb-7 pt-8 text-center sm:px-8">
          <svg viewBox="0 0 100 44" className="holiday-shipping-holly mx-auto mb-3 h-11 w-24" aria-hidden="true">
            <path d="M48 30C36 25 30 11 9 9L15 17L8 21L20 24L19 32L30 30L35 38Z" fill="currentColor" opacity=".8" />
            <path d="M52 30C64 25 70 11 91 9L85 17L92 21L80 24L81 32L70 30L65 38Z" fill="currentColor" opacity=".8" />
            <path d="M18 17L45 30M82 17L55 30" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <g className="holiday-shipping-berries" strokeWidth="1"><circle cx="45" cy="29" r="5"/><circle cx="55" cy="29" r="5"/><circle cx="50" cy="36" r="5"/></g>
          </svg>
          <p className="mb-2 text-xs font-semibold uppercase">A little holiday heads-up</p>
          <DialogTitle className="font-heading text-3xl font-bold leading-tight tracking-normal sm:text-4xl">Christmas Shipping</DialogTitle>
          <DialogDescription className="mt-2 text-base leading-snug text-inherit">Sending a little joy? Please keep these dates in mind.</DialogDescription>
        </div>
        <div className="space-y-5 px-6 py-6 sm:px-8 sm:py-7">
          {!lateDecember && <div className="flex items-start gap-3">
            <Truck className="holiday-shipping-date mt-1 h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="holiday-shipping-date text-xl font-bold leading-tight">December {expedited.from}–{expedited.through}</h3>
              <p className="mt-1 text-base leading-snug">Important Christmas gifts purchased during these dates should use <strong>{expedited.requiredDays}-day shipping</strong> to ensure timely delivery.</p>
            </div>
          </div>}
          <div className={lateDecember ? "flex items-start gap-3" : "holiday-shipping-divider flex items-start gap-3 border-t pt-5"}>
            <CalendarClock className="holiday-shipping-late mt-1 h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="holiday-shipping-late text-xl font-bold leading-tight">December {notGuaranteed.from}–{notGuaranteed.through}</h3>
              <p className="mt-1 text-base leading-snug">Unfortunately, <strong>Lay-n-Go cannot guarantee arrival before Christmas</strong> for orders shipping during these dates. We wish you all a very Merry Christmas &amp; Happy Holidays from our family to yours!</p>
            </div>
          </div>
          <div className="holiday-shipping-divider flex items-start gap-3 border-t pt-5">
            <Tag className="holiday-shipping-date mt-1 h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="holiday-shipping-date text-xl font-bold leading-tight">A Little Help from Lay-n-Go!</h3>
              <p className="mt-1 text-base leading-snug">You can use code <strong>2026THANKS</strong> to get 10% off your order to help with any additional shipping charges.</p>
            </div>
          </div>
          <Button className="holiday-shipping-cta h-12 w-full gap-2 rounded-md text-base font-semibold" onClick={dismiss}>Continue Shopping<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}