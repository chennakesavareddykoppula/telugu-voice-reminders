import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

it("refuses /v1/health without a token", async () => {
  const res = await exports.default.fetch("https://w.test/v1/health");
  expect(res.status).toBe(401);
});

it("refuses a wrong token of the same length", async () => {
  const res = await exports.default.fetch("https://w.test/v1/health", {
    headers: { "X-App-Token": "best-token" },
  });
  expect(res.status).toBe(401);
});
