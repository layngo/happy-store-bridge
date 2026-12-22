import { describe, expect, it } from "vitest";
import { holidayShippingRequirement, isHolidayShippingNoticeActive, isLateDecemberChristmasNoticeActive, HOLIDAY_SHIPPING_RULES } from "./holidayShipping";

describe("temporary holiday shipping notice", () => {
  it("runs the original Christmas notice for December 16 through 20 in New York", () => {
    expect(isHolidayShippingNoticeActive(Date.parse("2026-12-15T23:59:59-05:00"))).toBe(false);
    for (const day of [16, 17, 18, 19, 20]) {
      expect(isHolidayShippingNoticeActive(Date.parse(`2026-12-${day}T12:00:00-05:00`))).toBe(true);
    }
    expect(isHolidayShippingNoticeActive(Date.parse("2026-12-21T00:00:00-05:00"))).toBe(false);
  });
  it("runs the late December popup December 21–24 and restores the welcome popup on December 25 in New York", () => {
    expect(isLateDecemberChristmasNoticeActive(Date.parse("2026-12-20T23:59:59-05:00"))).toBe(false);
    expect(isLateDecemberChristmasNoticeActive(Date.parse("2026-12-21T00:00:00-05:00"))).toBe(true);
    for (const day of [21, 22, 23, 24]) {
      expect(isLateDecemberChristmasNoticeActive(Date.parse(`2026-12-${day}T12:00:00-05:00`))).toBe(true);
    }
    expect(isLateDecemberChristmasNoticeActive(Date.parse("2026-12-24T23:59:59-05:00"))).toBe(true);
    const christmas = Date.parse("2026-12-25T00:00:00-05:00");
    expect(isLateDecemberChristmasNoticeActive(christmas)).toBe(false);
    expect(isHolidayShippingNoticeActive(christmas)).toBe(false);
  });
  it("requires paid two-day shipping for shipments December 18–20", () => {
    expect(HOLIDAY_SHIPPING_RULES.expedited.requiredDays).toBe(2);
    for (const day of [18, 19, 20]) expect(holidayShippingRequirement(day)).toBe("two-day-required");
    expect(holidayShippingRequirement(17)).toBe(null);
    expect(holidayShippingRequirement(21)).not.toBe("two-day-required");
  });
  it("does not guarantee Christmas arrival for shipments December 21–24", () => {
    for (const day of [21, 22, 23, 24]) expect(holidayShippingRequirement(day)).toBe("not-guaranteed");
    expect(holidayShippingRequirement(20)).not.toBe("not-guaranteed");
    expect(holidayShippingRequirement(25)).toBe(null);
  });
});