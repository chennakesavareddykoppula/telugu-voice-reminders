import { env, exports } from "cloudflare:workers";
import { expect, it } from "vitest";
import { takeDailySlot } from "../src/cap";

it("allows 200 a day and refuses the 201st", async () => {
  for (let i = 1; i <= 200; i++) {
    expect(await takeDailySlot(env.USAGE, "2026-12-07", 200)).toBe(true);
  }
  expect(await takeDailySlot(env.USAGE, "2026-12-07", 200)).toBe(false);
});

it("starts again on a new day", async () => {
  for (let i = 1; i <= 3; i++) await takeDailySlot(env.USAGE, "2026-12-07", 3);
  expect(await takeDailySlot(env.USAGE, "2026-12-07", 3)).toBe(false);
  expect(await takeDailySlot(env.USAGE, "2026-12-08", 3)).toBe(true);
});

it("answers 429 daily_limit once the cap is used up", async () => {
  const today = new Date().toISOString().slice(0, 10);
  await env.USAGE.put(`count:${today}`, String(Number(env.DAILY_CAP)));
  const res = await exports.default.fetch("https://w.test/v1/health", {
    headers: { "X-App-Token": "test-token" },
  });
  expect(res.status).toBe(429);
  expect(await res.json()).toEqual({ error: "daily_limit" });
});
