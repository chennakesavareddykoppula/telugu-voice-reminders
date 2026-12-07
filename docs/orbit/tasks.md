# Tasks: Telugu Voice Reminders

Version 1, 2026-12-06. Architecture: [architecture.md](architecture.md). Android first.

## Milestones

| Milestone | Leaves the product able to | Tasks |
|---|---|---|
| M1 Skeleton and day-one tests | Install an APK built by CI that reaches the live cloud helper and rings a test alarm on silent; Telugu speech accuracy measured | T1-T5 |
| M2 Reminders without voice | Typed reminders with every repeat and mode, firing offline and after a restart | T6-T11 |
| M3 Voice capture in Telugu | Hold, speak, confirm, saved | T12-T16 |
| M4 Hardening and operations | Health check, rollback, cost report, missed-alarm self-check | T17-T20 |

## M1 Skeleton and day-one tests

| ID | Task | Serves | Test (written first) | Done check | Depends on | Size | Issue |
|---|---|---|---|---|---|---|---|
| T1 | Repository, CI, `.env.example` | N2 | CI runs `flutter test` and worker tests on a pull request | CI green on main; no secrets tracked | - | S | |
| T2 | Budget guard: free plan, daily cap 200 | N1 | 201st request in a day gets 429 | Cap test passes against the deployed Worker | T1 | S | |
| T3 | Worker skeleton deployed from CI | N2 | `/v1/health` returns ok with the token, 401 without | Smoke test passes against the live URL | T2 | M | |
| T4 | App skeleton: health call and a test alarm on silent | R3, R5 | Widget test of the status line; unit test of alarm settings | APK from CI shows "connected" and rings with the phone on silent | T3 | M | |
| T5 | Telugu speech spike: Whisper plus model on 10 owner phrases | R1, N3 | Eval script scores parsed schedules against expected | Score printed; bar 8 of 10 decides Whisper or a fallback | T3 | M | |

## M2 Reminders without voice

| ID | Task | Serves | Test (written first) | Done check | Depends on | Size | Issue |
|---|---|---|---|---|---|---|---|
| T6 | Reminder model and on-phone database | R6 | Save, load, edit, delete round trip | Reminders survive an app restart | T4 | S | |
| T7 | Repeat engine: once, every N hours in a window, daily, weekly, yearly | R2, R7 | 09:00-21:00 hourly gives 13, none at 21:01; 29 Feb falls back to 28 Feb; eve-of alert at 20:00 | All repeat tests pass | T6 | M | |
| T8 | Modes: silent notification, ringtone alarm, voice alarm | R3 | Mode maps to the right scheduler call | Each mode tried on the phone on silent | T7 | M | |
| T9 | Record my voice: clips up to 30 s | R4 | 30 s accepted, 31 s refused | Clip plays in voice mode | T8 | S | |
| T10 | List, edit, pause, snooze 10 min, done | R6 | Snooze moves 10 min; done skips only this occurrence | Tried on the phone | T8 | M | |
| T11 | Reschedule after restart and app update | N4, R5 | Boot handler schedules every enabled reminder | Reboot test, then airplane-mode test | T8 | S | |

## M3 Voice capture in Telugu

| ID | Task | Serves | Test (written first) | Done check | Depends on | Size | Issue |
|---|---|---|---|---|---|---|---|
| T12 | Hold to speak: record and send to `/v1/parse` | R1 | Fake server receives the audio | Real clip reaches the Worker | T5, T6 | S | |
| T13 | Worker `/v1/parse`: Whisper, model, schema check | R1 | Invalid model output is refused (guardrail test); eval cases from T5 | Eval bar 8 of 10 met live | T5 | M | |
| T14 | Confirm and edit screen | R1 | Widget test: fields filled from JSON, empty on invalid | Owner confirms three real reminders | T12, T13 | M | |
| T15 | Offline queue for recordings | R1 | Queued clip is sent when online | Airplane-mode add, then reconnect | T12 | S | |
| T16 | Speed check: clip to confirm screen under 8 s | N3 | Timer test with a 10 s fixture | Live timing printed under 8 s | T14 | S | |

## M4 Hardening and operations

| ID | Task | Serves | Test (written first) | Done check | Depends on | Size | Issue |
|---|---|---|---|---|---|---|---|
| T17 | Release tag and rollback: previous APK and previous Worker | N4 | Rollback script dry run | Rollback rehearsed once | T16 | S | |
| T18 | Daily health check workflow opens an issue on failure | N1 | Failing fixture opens an issue | A stopped Worker raises an issue | T17 | S | |
| T19 | Monthly cost and usage report | N1 | Report shows requests against the cap | Report in the repo's issues | T18 | S | |
| T20 | Missed-alarm self-check in the app | R2, R3 | A late fire is logged and shown | Week of real use reviewed | T11 | M | |

## Coverage

| Requirement | Tasks |
|---|---|
| R1 | T5, T12, T13, T14, T15 |
| R2 | T7, T20 |
| R3 | T4, T8, T20 |
| R4 | T9 |
| R5 | T4, T11 |
| R6 | T6, T10 |
| R7 | T7 |
| N1 | T2, T18, T19 |
| N2 | T1, T3 |
| N3 | T5, T16 |
| N4 | T11, T17 |

Limits with an acceptance check: 200 requests a day (T2), 13 hourly fires and none past the window (T7), 30 s clip (T9), 10 min snooze (T10), 8 s to confirm (T16), eval bar 8 of 10 (T5, T13).

Gaps: none. iPhone is out of version 1 scope by the owner's choice.

## Task cards (M1)

### T1 Repository, CI, `.env.example`

Serves: N2. Depends on: none. Size: S. Issue: -

**Files**
- Create: `app/` (via `flutter create --org dev.telugureminders --platforms android app`), `worker/package.json` (scripts: `"test": "vitest run"`), `worker/package-lock.json`, `worker/tsconfig.json`, `worker/vitest.config.ts` (`@cloudflare/vitest-plugin`, test binding `APP_TOKEN=test-token`), `worker/src/index.ts`, `worker/test/smoke.test.ts`, `worker/wrangler.jsonc`, `.env.example`, `.gitignore`, `.github/workflows/ci.yml` (read-only token permissions)
- Test: `app/test/smoke_test.dart`, `worker/test/smoke.test.ts`, `tools/test_ci_file.sh`

**Tests that read these files:** none (new repository).

**Steps**
0. Commit a README straight to `main` so pull requests have a base; every later change goes through a pull request.
1. `flutter create --org dev.telugureminders --platforms android app`. Replace `app/test/widget_test.dart` with `app/test/smoke_test.dart` asserting the app title text is `Telugu Reminders`. Run `cd app && flutter test`. Expect: `Some tests failed` (title is still the template's).
2. Set the `MaterialApp` title and home text to `Telugu Reminders`. Run `flutter test`. Expect: `All tests passed!`.
3. In `worker/`: `npm init -y`, add `wrangler`, `vitest`, `@cloudflare/vitest-plugin` (the old `vitest-pool-workers` is deprecated), `typescript`, `@cloudflare/workers-types` as dev dependencies; `"type": "module"` in `package.json`. Write `worker/test/smoke.test.ts`: `GET /v1/health` with no token returns 401. Run `npm test --prefix worker`. Expect: 1 failed.
4. Write `worker/src/index.ts` returning 401 when the `X-App-Token` header does not equal `env.APP_TOKEN`. Expect: 1 passed.
5. `.github/workflows/ci.yml`: on pull request and push to main; job `app` (`actions/setup-java` Java 17, `subosito/flutter-action` stable, `working-directory: app`, `flutter test`, `flutter build apk --debug`); job `worker` (Node 22, `working-directory: worker`, `npm ci`, `npm test`).
6. `tools/test_ci_file.sh`: fails unless `ci.yml` contains `flutter test` and `npm test`. Add it as a CI step.
7. `.env.example`: `APP_TOKEN=<random 32+ characters>`, `CLOUDFLARE_ACCOUNT_ID=<id>`, `CLOUDFLARE_API_TOKEN=<Workers edit token>`. `.gitignore` includes `.env`, `.dev.vars`, `worker/eval/audio/`.

**Done check:** CI run on the pull request is green, and `git ls-files | grep -cE '(^|/)\.(env|dev\.vars)$'` prints `0`.

**Also:** CI change test is step 6.

**Watch out:** Flutter and `@cloudflare/vitest-pool-workers` versions move fast; pin what installs on the day and record them in `STATE.md` Toolchain. Check the vitest pool setup with one real run before writing more tests.

### T2 Budget guard: free plan, daily cap 200

Serves: N1. Depends on: T1. Size: S. Issue: -

**Files**
- Change: `worker/src/index.ts`, `worker/wrangler.jsonc`
- Create: `worker/src/cap.ts`, `docs/orbit/budget.md`, `tools/cap_probe.sh`
- Test: `worker/test/cap.test.ts`

**Tests that read these files:** `worker/test/smoke.test.ts` (imports `index.ts`).

**Interfaces**
- `takeDailySlot(store: KVNamespace, today: string, cap = 200): Promise<boolean>`: true while under the cap; false at the cap. Key `count:<YYYY-MM-DD>` (UTC), expires after 2 days. The cap comes from the `DAILY_CAP` variable in `wrangler.jsonc`: 200 in production, 3 in `[env.staging]`; there is no request parameter that changes it.

**Steps**
1. Test: 200 calls return true, the 201st returns false; a new day resets. Run `npm test --prefix worker`. Expect: failing import.
2. Write `cap.ts` using a KV namespace binding `USAGE` (a local test binding in `vitest.config.ts`; the real namespace is created in T3 before the first deploy). Expect: pass.
3. Test: the 201st authorised request to any `/v1/*` route gets HTTP 429 with body `{"error":"daily_limit"}`. Red, then wire it into `index.ts`. Green.
4. `docs/orbit/budget.md`: Cloudflare account on the Free plan, no payment method; Workers AI free allocation 10,000 units a day, after which calls fail rather than bill on the Free plan. The owner confirms in the dashboard that no card is on file.

**Done check:** `npm test --prefix worker` passes, and after T3 deploys, `tools/cap_probe.sh` (sends requests to the staging Worker, whose `DAILY_CAP` is 3) prints `429 at request 4`.

**Watch out:** KV is eventually consistent; at 200 a day the cap is a guard, not an exact count. Assumption to check with one real run: Workers AI on a Free account fails, not bills, past the allocation; confirm on the Cloudflare pricing page on the day.

### T3 Worker skeleton deployed from CI

Serves: N2. Depends on: T2. Size: M. Issue: -

**Files**
- Change: `worker/src/index.ts`, `.github/workflows/ci.yml`
- Create: `.github/workflows/deploy-worker.yml`, `tools/smoke.sh`, `docs/orbit/cloudflare-setup.md`
- Test: `worker/test/health.test.ts`

**Tests that read these files:** `worker/test/smoke.test.ts`, `worker/test/cap.test.ts`, `tools/test_ci_file.sh`.

**Interfaces**
- `GET /v1/health` with header `X-App-Token`: `200 {"ok":true,"version":"<git sha>"}` (deployed with `wrangler deploy --var VERSION:$GITHUB_SHA`); wrong or missing token: `401 {"error":"unauthorized"}`.

**Steps**
1. Test both responses. Red, then green.
2. `deploy-worker.yml`: on push to main touching `worker/**`, `npx wrangler deploy` with secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` from GitHub secrets; set `APP_TOKEN` with `wrangler secret put` from a GitHub secret.
3. `tools/smoke.sh <url>`: prints `health ok` on 200 with the token and `auth ok` on 401 without.
4. Before the first deploy: `npx wrangler kv namespace create USAGE` (and `--env staging`), and put both ids in `wrangler.jsonc`.
5. Owner steps, written click by click in `docs/orbit/cloudflare-setup.md`: (a) sign up at dash.cloudflare.com on the Free plan, adding no payment method; (b) Workers & Pages, choose a workers.dev subdomain; (c) My Profile, API Tokens, Create Token, template "Edit Cloudflare Workers"; copy it; (d) copy the Account ID from the Workers overview page; (e) in the GitHub repository, Settings, Secrets and variables, Actions, add `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, and `APP_TOKEN` (the builder generates it with `openssl rand -hex 24` and gives it to the owner privately). After the first deploy, add `WORKER_URL` the same way.

**Done check:** `tools/smoke.sh "$WORKER_URL"` (the URL Wrangler prints, recorded in `STATE.md`) prints `health ok` and `auth ok`.

**Watch out:** the token must never appear in logs: the smoke script masks it, and a test asserts a 401 body does not echo the header value. Wrangler prints the deployed URL; record it in `STATE.md`.

### T4 App skeleton: health call and a test alarm on silent

Serves: R3, R5. Depends on: T3. Size: M. Issue: -

**Files**
- Change: `app/pubspec.yaml`, `app/lib/main.dart`, `app/android/app/src/main/AndroidManifest.xml`, `app/android/app/build.gradle` (minSdk and desugaring as the `alarm` README requires), `.github/workflows/ci.yml`
- Create: `app/lib/health.dart`, `app/lib/test_alarm.dart`, `app/assets/sounds/test_te.mp3` (a 3-second tone made with `ffmpeg -f lavfi -i sine=frequency=880:duration=3 test_te.mp3`; the owner's Telugu clips come in T9)
- Test: `app/test/health_test.dart`, `app/test/test_alarm_test.dart`

**Tests that read these files:** `app/test/smoke_test.dart`.

**Interfaces**
- `Future<HealthStatus> checkHealth(http.Client client, Uri base, String token)`: `connected`, `unauthorized` or `offline`.
- `AlarmSettings buildTestAlarm(DateTime at)`: id 1, asset `assets/sounds/test_te.mp3`, loop off, vibrate on.

**Steps**
1. Health test with a mock client for each of the three results. Red, then write `health.dart`. Green.
2. Add the `alarm` package (pin the version that installs). Test `buildTestAlarm` fields. Red, then green.
3. Home screen: status line ("Connected" / "Not connected") and a button "Ring a test alarm in 1 minute". Base URL and token come from `--dart-define` with the GitHub secrets `WORKER_URL` and `APP_TOKEN`. One shared token is baked into the APK; rotating the secret and rebuilding revokes old installs (N2).
4. Android manifest permissions the `alarm` package's README lists for exact alarms and full-screen notifications; follow its setup section exactly on the day. Add `permission_handler` to ask for notifications (POST_NOTIFICATIONS) and to open the exact-alarm settings page when that permission is missing.
5. On push to main, CI builds a release APK signed with a debug key and attaches it to a GitHub release named `v0.1.<run number>`.
6. Write `docs/orbit/install-android.md`: on the phone, sign in at github.com, open Releases, download the APK, allow "Install unknown apps" for the browser when Android asks, open the file.

**Done check:** the owner installs the APK, sees "Connected", sets the phone to silent, taps the button, and the alarm rings within 1 minute. Repeat with airplane mode on after tapping (R5).

**Also:** widget test for the status line and the button.

**Watch out:** assumption to check first with one real run: the `alarm` package can play a file path (needed later for the owner's recordings in T9), not only bundled assets. If it cannot, flag it before M2 starts. Android 14 needs the exact-alarm permission granted by the user; the app must open the settings page when it is missing.

### T5 Telugu speech spike: Whisper plus model on 10 owner phrases

Serves: R1, N3. Depends on: T3. Size: M. Issue: -

**Files**
- Create: `worker/src/parse.ts`, `worker/eval/phrases.json`, `worker/eval/run_eval.ts`, `worker/src/schedule_schema.ts`; add `tsx` to devDependencies; `.gitignore` already holds `worker/eval/audio/`
- Test: `worker/test/schema.test.ts`

**Tests that read these files:** none yet.

**Interfaces**
- `validateSchedule(x: unknown): Schedule | null`. `Schedule = { title: string; kind: "once"|"hourly"|"daily"|"weekly"|"yearly"; time?: "HH:MM"; weekday?: 1-7 (ISO: 1 is Monday, 6 is Saturday); early_alert?: boolean; date?: "MM-DD"|"YYYY-MM-DD"; interval_hours?: number; window_start?: "HH:MM"; window_end?: "HH:MM" }`.
- Mode (silent, ringtone, voice) is not in the schedule: it is chosen on the confirm screen (T14).
- `POST /v1/parse` (token required, counts toward the daily cap): body is the raw audio; returns the `parseAudio` result. T5 adds it; T13 hardens it.
- `parseAudio(ai: Ai, audio: Uint8Array): Promise<{ text: string; english: string; schedule: Schedule | null; ms: number }>`.

**Steps**
1. Schema tests: valid weekly Saturday 08:00 passes; missing `kind`, `weekday` 8, or `time` "25:00" return null. Red, then green.
2. `parse.ts`: Whisper (`@cf/openai/whisper-large-v3-turbo`) to transcribe; then a Workers AI instruction model (Llama 3.1 8B was retired on 2026-05-30; the eval compares Gemma 4 26B-A4B, Qwen3 30B-A3B and Llama 3.3 70B, and the best one becomes the default) with a fixed prompt in `parse.ts` that lists the schema, today's date, and asks for JSON only; validate with step 1.
3. `phrases.json` holds these 10 phrases with expected schedules: Vitamin D every Saturday 08:00 (weekly, 6, 08:00); water every hour 09:00-21:00 (hourly, 1, window); friend's birthday on a date the owner gives (yearly, early_alert true); "రేపు సాయంత్రం 6కి అమ్మకి ఫోన్ చేయి" (once, tomorrow 18:00); "ప్రతి రోజు రాత్రి 10కి మందులు" (daily, 22:00); "every Monday 9 AM gym fees" (weekly, 1, 09:00); "ప్రతి 2 గంటలకి కళ్ళకి విశ్రాంతి, 10 నుండి 6 వరకు" (hourly, 2, 10:00-18:00); "January 15 Sankranti wishes" (yearly, 01-15, 09:00); "ఈ రోజు 3 గంటలకి bill కట్టు" (once, today 15:00); "every month 1st rent" (expected null: monthly is not supported, the confirm screen must open empty). The owner records each on the phone's voice recorder (m4a, as T12 will send) and attaches the 10 files in the project thread; the builder saves them to `worker/eval/audio/01.m4a` to `10.m4a`.
4. `run_eval.ts` posts each clip to the deployed `/v1/parse`, and a phrase passes when every schedule field except `title` equals the expected one (phrase 10 passes when the schedule is null). It prints per-phrase pass or fail, the score, and the median time.

**Done check:** `npx tsx worker/eval/run_eval.ts` prints `score N/10, median M ms`. N of 8 or more keeps Whisper; below 8, stop and ask the owner about Sarvam.

**Also:** eval case set `phrases.json` with bar 8 of 10; guardrail test is step 1.

**Watch out:** assumption to check with one real run: the Whisper model's input format on Workers AI (base64 or byte array) and whether `language: "te"` and a translate option are accepted; read the model page on the day. The audio files are the owner's voice: keep them out of the repository (`worker/eval/audio/` in `.gitignore`).
