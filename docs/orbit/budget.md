# Budget guard

Target: $0 a month (N1). How that is kept:

1. **Cloudflare Free plan with no payment method.** On the Free plan, Workers and Workers AI stop
   at their limits instead of billing. The owner checks once in the dashboard (Manage Account,
   Billing) that no card is on file.
2. **Free allowances.** Workers: 100,000 requests a day. Workers AI: 10,000 units a day
   (Whisper large-v3-turbo uses about 47 per minute of audio; Llama 3.3 70B about 27 per
   1,000 words in and 205 per 1,000 out, so one spoken reminder costs about 65 units and the free
   allowance covers about 150 a day).
   Sources: https://developers.cloudflare.com/workers/platform/pricing/ ,
   https://developers.cloudflare.com/workers-ai/platform/pricing/ (checked 2026-12-06).
3. **Our own cap.** The Worker answers `429 {"error":"daily_limit"}` after `DAILY_CAP` requests
   in a UTC day: 200 in production, 3 on the staging Worker (for `tools/cap_probe.sh`).
   The cap is set in `worker/wrangler.jsonc`; no request can change it.
4. **Paid services.** None. Sarvam AI is a possible fallback for Telugu speech and needs the
   owner's yes before any account is created.

Confirmed in Cloudflare's pricing docs (2026-12-07): on the Free plan, Workers AI past 10,000
units a day fails with an error and resets at 00:00 UTC. There is no bill. The app then says
"try again tomorrow or type it".
