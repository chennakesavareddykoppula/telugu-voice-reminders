import { describe, expect, it } from "vitest";
import { parseReminder, toSchedule, type AiLike } from "../src/parse";

const NOW = "2026-12-07T10:00"; // a Monday

function fakeAi(stt: string, llm: unknown, calls: string[] = []): AiLike {
  return {
    async run(model, input) {
      calls.push(model);
      if (model.includes("whisper")) {
        expect(input).toMatchObject({ language: "te", task: "transcribe" });
        expect(String(input.initial_prompt)).toContain("శనివారం");
        return { text: stt };
      }
      if (llm instanceof Error) throw llm;
      return { response: llm };
    },
  };
}

describe("parseReminder", () => {
  it("audio goes through Whisper, then the model, and comes back validated", async () => {
    const calls: string[] = [];
    const r = await parseReminder(
      fakeAi(" ప్రతి శనివారం ఉదయం 8 గంటలకి విటమిన్ D ", { title: "విటమిన్ D", kind: "weekly", weekday: 6, time: "08:00" }, calls),
      { audio: "AAAA", now: NOW },
    );
    expect(r).toEqual({
      status: 200,
      body: { text: "ప్రతి శనివారం ఉదయం 8 గంటలకి విటమిన్ D", schedule: { title: "విటమిన్ D", kind: "weekly", weekday: 6, time: "08:00" } },
    });
    expect(calls[0]).toContain("whisper");
  });

  it("typed text skips Whisper", async () => {
    const calls: string[] = [];
    await parseReminder(fakeAi("", { title: "x", kind: "daily", time: "21:00" }, calls), { text: "రోజూ రాత్రి 9", now: NOW });
    expect(calls.some((c) => c.includes("whisper"))).toBe(false);
  });

  it("guardrail: invalid model output gives schedule null, never a bad schedule", async () => {
    const r = await parseReminder(fakeAi("", { title: "x", kind: "monthly", time: "99:00" }), { text: "x", now: NOW });
    expect(r).toEqual({ status: 200, body: { text: "x", schedule: null } });
  });

  it("guardrail: JSON-mode failure gives schedule null", async () => {
    const r = await parseReminder(fakeAi("", new Error("JSON Mode couldn't be met")), { text: "x", now: NOW });
    expect(r.body).toEqual({ text: "x", schedule: null });
  });

  it("reads JSON the model returned as a string", async () => {
    const r = await parseReminder(fakeAi("", 'Here: {"title":"t","kind":"daily","time":"07:00"}'), { text: "x", now: NOW });
    expect(r.body).toMatchObject({ schedule: { kind: "daily", time: "07:00" } });
  });

  it.each([
    [{ now: "today", text: "x" }, "bad_now"],
    [{ now: NOW }, "no_input"],
    [{ now: NOW, text: "x", model: "@cf/some/other" }, "bad_model"],
    [{ now: NOW, audio: "A".repeat(2_000_001) }, "audio_too_large"],
  ])("refuses %j with %s", async (req, error) => {
    const r = await parseReminder(fakeAi("", {}), req as never);
    expect(r).toEqual({ status: 400, body: { error } });
  });
});

describe("toSchedule", () => {
  it("gives a yearly reminder without a time 09:00, but not a weekly one", () => {
    expect(toSchedule({ title: "b", kind: "yearly", date: "03-15" }, NOW)).toMatchObject({ time: "09:00" });
    expect(toSchedule({ title: "v", kind: "weekly", weekday: 6 }, NOW)).toBeNull();
  });
  it("ignores in_minutes 0", () => {
    expect(toSchedule({ title: "t", kind: "once", date: "2026-12-08", time: "07:00", in_minutes: 0 }, NOW)).toEqual({
      title: "t", kind: "once", date: "2026-12-08", time: "07:00",
    });
  });
  it("turns in_minutes into a date and time, across midnight", () => {
    expect(toSchedule({ title: "స్టవ్ ఆఫ్", kind: "once", in_minutes: 30 }, "2026-12-07T23:45")).toEqual({
      title: "స్టవ్ ఆఫ్", kind: "once", date: "2026-12-08", time: "00:15",
    });
  });
});
