import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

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

describe("/v1/parse routing", () => {
  it("refuses a body that is not JSON", async () => {
    const res = await exports.default.fetch(
      new Request("https://w/v1/parse", { method: "POST", headers: { "X-App-Token": "test-token" }, body: "nope" }),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_json" });
  });
  it("needs the token", async () => {
    const res = await exports.default.fetch(new Request("https://w/v1/parse", { method: "POST", body: "{}" }));
    expect(res.status).toBe(401);
  });
});
