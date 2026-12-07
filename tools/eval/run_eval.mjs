#!/usr/bin/env node
// Scores /v1/parse against tools/eval/phrases.json. Bar: 8 of 10.
// Usage: WORKER_URL=... APP_TOKEN=... node tools/eval/run_eval.mjs [--clips DIR] [--model MODEL]
// Without --clips it sends the written text (tests the model step only).
// With --clips it sends each clip DIR/<id>.* (tests Whisper plus the model).
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const clips = arg("--clips");
// Clips use their own expectations (the owner changed some names and dates when recording).
const { now, cases } = JSON.parse(readFileSync(join(here, clips ? "clips.json" : "phrases.json"), "utf8"));
const model = arg("--model");
const url = process.env.WORKER_URL;
const token = process.env.APP_TOKEN;
if (!url || !token) {
  console.error("Set WORKER_URL and APP_TOKEN");
  process.exit(2);
}

export function matches(expect, got) {
  if (!got) return false;
  return Object.entries(expect).every(([k, v]) => got[k] === v);
}

let score = 0;
let total = 0;
for (const c of cases) {
  const body = { now, debug: true, ...(model ? { model } : {}) };
  if (clips) {
    const file = readdirSync(clips).find((f) => f.startsWith(c.id + "."));
    if (!file) {
      console.log(`${c.id}  SKIP  no clip`);
      continue;
    }
    body.audio = readFileSync(join(clips, file)).toString("base64");
  } else {
    body.text = c.text;
  }
  total++;
  await new Promise((r) => setTimeout(r, 1500)); // KV allows one counter write a second
  const t0 = Date.now();
  const res = await fetch(url.replace(/\/$/, "") + "/v1/parse", {
    method: "POST",
    headers: { "content-type": "application/json", "X-App-Token": token },
    body: JSON.stringify(body),
  });
  const out = await res.json().catch(() => ({}));
  const ok = res.ok && matches(c.expect, out.schedule);
  if (ok) score++;
  console.log(`${c.id}  ${ok ? "PASS" : "FAIL"}  ${Date.now() - t0} ms  heard: ${out.text ?? res.status}`);
  if (!ok) console.log(`      want ${JSON.stringify(c.expect)}\n      got  ${JSON.stringify(out.schedule ?? out)}`);
  if (!ok && out.debug) console.log(`      model ${JSON.stringify(out.debug).slice(0, 600)}`);
}
console.log(`\nScore: ${score} of ${total} (bar: 8 of 10)`);
process.exit(total >= 10 && score >= 8 ? 0 : 1);
