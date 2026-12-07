import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

it("answers /v1/health with ok and the version when the token is right", async () => {
  const res = await exports.default.fetch("https://w.test/v1/health", {
    headers: { "X-App-Token": "test-token" },
  });
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual({ ok: true, version: "dev" });
});

it("does not echo the token in a 401 body", async () => {
  const res = await exports.default.fetch("https://w.test/v1/health", {
    headers: { "X-App-Token": "secret-value-xyz" },
  });
  expect(res.status).toBe(401);
  expect(await res.text()).not.toContain("secret-value-xyz");
});
