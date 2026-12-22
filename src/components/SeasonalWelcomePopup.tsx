import { useEffect, useState } from "react";
import { FirstVisitDiscountPopup } from "@/components/FirstVisitDiscountPopup";
import { HolidayShippingPopup } from "@/components/HolidayShippingPopup";
import { LateDecemberChristmasPopup } from "@/components/LateDecemberChristmasPopup";
import { isHolidayShippingNoticeActive, isLateDecemberChristmasNoticeActive } from "@/lib/holidayShipping";

/** Retain the original welcome offer and restore it automatically after the notice expires. */
export function SeasonalWelcomePopup() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  if (isLateDecemberChristmasNoticeActive(now)) return <LateDecemberChristmasPopup />;
  return isHolidayShippingNoticeActive(now) ? <HolidayShippingPopup /> : <FirstVisitDiscountPopup />;
}