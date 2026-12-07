# Journal: Telugu Voice Reminders

Every change and every roadblock, newest first.

| When | Kind | What | Commit |
|---|---|---|---|
| 2026-12-07 | Change | **T5 speech spike started.** Worker `POST /v1/parse` (JSON: base64 `audio` or `text`, plus phone-local `now`): Whisper large-v3-turbo (Telugu) then Llama 3.1 8B in JSON mode; output checked by `validateSchedule`, invalid output gives `schedule: null`. Relative times ("in 30 minutes") come back as `in_minutes` and are worked out in code, not by the model. Eval: `tools/eval` with 10 phrases, run by the `Telugu speech eval` workflow (the APP_TOKEN secret lives only in GitHub). First pass scores the written text; the clip pass waits for the owner's 10 recordings. | - |
| 2026-12-07 | Decision | **iPhone kept build-ready.** Owner has Android and iPhone but no Mac. Added `app/ios` with the alarm plugin setup and a CI job that builds it unsigned on GitHub's macOS runners; install steps for later in `iphone-later.md`. AlarmKit deferred to an iPhone task. | - |
| 2026-12-07 | Change | **Test alarm now plays the owner's own voice** saying "టాబ్లెట్స్ వేసుకోరా" (3 s phone recording, trimmed, louder, played 3 times with 1 s gaps, 8.5 s). Replaces the espeak-ng placeholder. Original kept outside the repo. | - |
| 2026-12-07 | Decision | **KV namespace ids are found or created at deploy time** (`tools/ensure_kv.mjs`) instead of committed, because this session cannot run Wrangler against the owner's account. Local `wrangler` commands therefore need the ids filled in by hand. **WORKER_URL lives in `app/config/app.json`** (public value) because the session cannot set GitHub variables. | - |
| 2026-12-06 | Review | **Cold read of M1 cards** by a fresh agent: 12 questions (eval phrases undefined, no route for the spike, pass rule, KV namespace owner, staging cap, shared token vs N2, APK install path, Cloudflare clicks, version var) plus missing files and commands. All fixed on the cards; N2 reworded to one shared revocable app token. | - |
| 2026-12-06 | Decision | **Android first, iPhone later.** Owner has no Mac and declined Apple's $99 a year for now. Flutter keeps iPhone one build away. | - |
| 2026-12-06 | Decision | **Free tiers only, open source first.** Whisper and an open-weight model on Cloudflare Workers AI; Sarvam only as an approved fallback. | - |
| 2026-12-06 | Roadblock | **stack-scout `facts.py` could not run**: this session cannot call the GitHub API for unattached repositories. Cleared by checking last commit date and licence with shallow git clones. Result: IndicConformerASR stale (last commit 2025-06-20). | - |
