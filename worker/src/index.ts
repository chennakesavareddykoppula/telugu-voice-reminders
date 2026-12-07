export interface Env {
  APP_TOKEN: string;
  VERSION: string;
  DAILY_CAP: string;
  USAGE: KVNamespace;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

import { takeDailySlot } from "./cap";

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
    if (!(await takeDailySlot(env.USAGE, today, cap))) {
      return json({ error: "daily_limit" }, 429);
    }
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === "/v1/health") {
      return json({ ok: true, version: env.VERSION });
    }
    return json({ error: "not_found" }, 404);
  },
};
