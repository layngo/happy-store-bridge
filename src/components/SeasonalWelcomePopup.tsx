import { useEffect, useState } from "react";
import { FirstVisitDiscountPopup } from "@/components/FirstVisitDiscountPopup";
import { HolidayShippingPopup } from "@/components/HolidayShippingPopup";
import { isHolidayShippingNoticeActive } from "@/lib/holidayShipping";

/** Retain the original welcome offer and restore it automatically after the notice expires. */
export function SeasonalWelcomePopup() {
  const [active, setActive] = useState(() => isHolidayShippingNoticeActive());
  useEffect(() => {
    const timer = window.setInterval(() => setActive(isHolidayShippingNoticeActive()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return active ? <HolidayShippingPopup /> : <FirstVisitDiscountPopup />;
}