import { env, exports } from "cloudflare:workers";
import { expect, it } from "vitest";
import { takeDailySlot } from "../src/cap";

it("allows 200 a day and refuses the 201st", async () => {
  for (let i = 1; i <= 200; i++) {
    expect(await takeDailySlot(env.USAGE, "2026-12-07", 200)).toBe("ok");
  }
  expect(await takeDailySlot(env.USAGE, "2026-12-07", 200)).toBe("limit");
});

it("starts again on a new day", async () => {
  for (let i = 1; i <= 3; i++) await takeDailySlot(env.USAGE, "2026-12-07", 3);
  expect(await takeDailySlot(env.USAGE, "2026-12-07", 3)).toBe("limit");
  expect(await takeDailySlot(env.USAGE, "2026-12-08", 3)).toBe("ok");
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

it("answers busy, not ok, when KV refuses the write (one write a second per key)", async () => {
  const store = {
    get: async () => "5",
    put: async () => {
      throw new Error("KV PUT failed: 429 Too Many Requests");
    },
  } as unknown as KVNamespace;
  expect(await takeDailySlot(store, "2026-12-07", 200)).toBe("busy");
});
