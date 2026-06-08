import { describe, expect, it } from "vitest";
import { businessMinutesBetween, overageMinutes } from "./business-hours";
import type { BusinessCalendar } from "./types";

const berlinCalendar: BusinessCalendar = {
  timezone: "Europe/Berlin",
  weeklyHours: {
    monday: [{ start: "09:00", end: "17:00" }],
    tuesday: [{ start: "09:00", end: "17:00" }],
    wednesday: [{ start: "09:00", end: "17:00" }],
    thursday: [{ start: "09:00", end: "17:00" }],
    friday: [{ start: "09:00", end: "17:00" }]
  },
  holidays: ["2026-05-14"]
};

describe("business-hours overage math", () => {
  it("counts only business minutes after the due time", () => {
    const minutes = overageMinutes({
      dueAt: "2026-05-11T15:30:00+02:00",
      completedAt: "2026-05-12T10:15:00+02:00",
      calendar: berlinCalendar
    });

    expect(minutes).toBe(165);
  });

  it("skips weekends and configured holidays", () => {
    const minutes = businessMinutesBetween(
      "2026-05-13T16:00:00+02:00",
      "2026-05-15T10:00:00+02:00",
      berlinCalendar
    );

    expect(minutes).toBe(120);
  });

  it("returns zero overage when completion is before or at the due time", () => {
    expect(
      overageMinutes({
        dueAt: "2026-05-11T14:30:00+02:00",
        completedAt: "2026-05-11T14:30:00+02:00",
        calendar: berlinCalendar
      })
    ).toBe(0);
  });
});
