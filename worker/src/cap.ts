// Daily request cap: keeps usage inside Cloudflare's free allowance (N1).
// KV is eventually consistent, so at this volume the cap is a guard, not an exact count.
// KV also refuses more than one write a second to the same key; then we answer "busy"
// rather than let the request through uncounted.
export type Slot = "ok" | "limit" | "busy";

export async function takeDailySlot(store: KVNamespace, today: string, cap = 200): Promise<Slot> {
  const key = `count:${today}`;
  const used = Number((await store.get(key)) ?? "0");
  if (used >= cap) return "limit";
  try {
    await store.put(key, String(used + 1), { expirationTtl: 2 * 24 * 60 * 60 });
  } catch {
    return "busy";
  }
  return "ok";
}
