export interface Env {
  APP_TOKEN: string;
  VERSION: string;
  DAILY_CAP: string;
  USAGE: KVNamespace;
  AI: AiLike;
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

import { takeDailySlot } from "./cap";
import { parseReminder, type AiLike } from "./parse";

const enc = new TextEncoder();

// Constant-time comparison so response timing does not reveal the token.
export function tokenMatches(given: string | null, expected: string): boolean {
  if (!given || !expected) return false;
  const a = enc.encode(given);
  const b = enc.encode(expected);
  if (a.byteLength !== b.byteLength) return false;
  return crypto.subtle.timingSafeEqual(a, b);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (!tokenMatches(request.headers.get("X-App-Token"), env.APP_TOKEN)) {
      return json({ error: "unauthorized" }, 401);
    }
    const today = new Date().toISOString().slice(0, 10);
    const cap = Number(env.DAILY_CAP) || 200;
    const slot = await takeDailySlot(env.USAGE, today, cap);
    if (slot === "limit") return json({ error: "daily_limit" }, 429);
    if (slot === "busy") return json({ error: "busy" }, 503, { "retry-after": "1" });
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === "/v1/health") {
      return json({ ok: true, version: env.VERSION });
    }
    if (request.method === "POST" && pathname === "/v1/parse") {
      if (Number(request.headers.get("content-length") ?? 0) > 2_100_000) {
        return json({ error: "too_large" }, 413);
      }
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad_json" }, 400);
      }
      try {
        const r = await parseReminder(env.AI, body as never);
        return json(r.body, r.status);
      } catch {
        return json({ error: "parse_failed" }, 500);
      }
    }
    return json({ error: "not_found" }, 404);
  },
};
