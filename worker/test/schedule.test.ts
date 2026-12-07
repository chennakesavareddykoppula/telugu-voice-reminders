import { describe, expect, it } from "vitest";
import { validateSchedule } from "../src/schedule";

describe("validateSchedule", () => {
  it("accepts weekly Vitamin D on Saturday 08:00", () => {
    expect(validateSchedule({ title: "Vitamin D", kind: "weekly", weekday: 6, time: "08:00" })).toEqual({
      title: "Vitamin D", kind: "weekly", weekday: 6, time: "08:00",
    });
  });
  it("fills the default 09:00-21:00 window for hourly water", () => {
    expect(validateSchedule({ title: "నీళ్లు", kind: "hourly" })).toEqual({
      title: "నీళ్లు", kind: "hourly", interval_hours: 1, window_start: "09:00", window_end: "21:00",
    });
  });
  it("accepts a yearly birthday on 29 Feb with an eve alert", () => {
    expect(validateSchedule({ title: "Ravi birthday", kind: "yearly", date: "02-29", time: "09:00", eve_alert: true }))
      .toMatchObject({ date: "02-29", eve_alert: true });
  });
  it("drops fields that do not belong to the kind", () => {
    expect(validateSchedule({ title: "Tablets", kind: "daily", time: "21:00", weekday: 3 })).toEqual({
      title: "Tablets", kind: "daily", time: "21:00",
    });
  });
  it.each([
    ["not an object", "hello"],
    ["missing title", { kind: "daily", time: "08:00" }],
    ["unknown kind", { title: "x", kind: "monthly", time: "08:00" }],
    ["bad time", { title: "x", kind: "daily", time: "25:00" }],
    ["weekday 0", { title: "x", kind: "weekly", weekday: 0, time: "08:00" }],
    ["impossible date", { title: "x", kind: "once", date: "2026-02-30", time: "08:00" }],
    ["yearly with a year", { title: "x", kind: "yearly", date: "2026-03-15", time: "08:00" }],
    ["window backwards", { title: "x", kind: "hourly", window_start: "21:00", window_end: "09:00" }],
    ["interval 0", { title: "x", kind: "hourly", interval_hours: 0 }],
  ])("refuses %s", (_name, input) => {
    expect(validateSchedule(input)).toBeNull();
  });
});
