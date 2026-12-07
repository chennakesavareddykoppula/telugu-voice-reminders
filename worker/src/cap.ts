// Daily request cap: keeps usage inside Cloudflare's free allowance (N1).
// KV is eventually consistent, so at this volume the cap is a guard, not an exact count.
export async function takeDailySlot(
  store: KVNamespace,
  today: string,
  cap = 200,
): Promise<boolean> {
  const key = `count:${today}`;
  const used = Number((await store.get(key)) ?? "0");
  if (used >= cap) return false;
  await store.put(key, String(used + 1), { expirationTtl: 2 * 24 * 60 * 60 });
  return true;
}
