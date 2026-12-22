// Five calendar days, December 16–20, in the store's New York time zone.
export const HOLIDAY_NOTICE_START = Date.parse("2026-12-16T00:00:00-05:00");
export const HOLIDAY_NOTICE_END = Date.parse("2026-12-21T00:00:00-05:00");
export const LATE_DECEMBER_NOTICE_START = HOLIDAY_NOTICE_END;
export const LATE_DECEMBER_NOTICE_END = Date.parse("2026-12-25T00:00:00-05:00");
export const HOLIDAY_SHIPPING_RULES = {
  expedited: { from: 18, through: 20, requiredDays: 2 },
  notGuaranteed: { from: 21, through: 24 },
} as const;

export function isHolidayShippingNoticeActive(now = Date.now()) {
  return now >= HOLIDAY_NOTICE_START && now < HOLIDAY_NOTICE_END;
}

export function isLateDecemberChristmasNoticeActive(now = Date.now()) {
  return now >= LATE_DECEMBER_NOTICE_START && now < LATE_DECEMBER_NOTICE_END;
}

export function holidayShippingRequirement(decemberDay: number) {
  const { expedited, notGuaranteed } = HOLIDAY_SHIPPING_RULES;
  if (decemberDay >= expedited.from && decemberDay <= expedited.through) return "two-day-required";
  if (decemberDay >= notGuaranteed.from && decemberDay <= notGuaranteed.through) return "not-guaranteed";
  return null;
}