# Product state: Telugu Voice Reminders

Started: 2026-12-06

## Current

- Stage: build
- Status: in progress
- Profile: startup

## Settings

- Code host: github (`chennakesavareddykoppula/telugu-voice-reminders`, public by the owner's choice)
- Work branch: main
- Release branch: main
- Promotion: none (personal app; a release is an APK attached to a GitHub release)
- Builders: subagents (Linux cloud shell; the owner installs APKs on Android from a Windows PC)
- Fast tests: `cd app && flutter test` and `cd worker && npm test`
- Full suite: same two commands (about 2 minutes, estimate)
- CI: GitHub Actions; a run per pull request and per commit on main
- Cloud helper: https://telugu-reminders.ckrkusa.workers.dev (staging: telugu-reminders-staging)
- Toolchain: Flutter 3.50.2 (Dart 3.14.2), Java 17, Node 22, wrangler 4.171, vitest 5.1, @cloudflare/vitest-plugin 1.10 (vitest-pool-workers is deprecated)
- Pace: ask at every gate

## Gates

| Stage | Status | Approved by | Date | Documents and hash |
|---|---|---|---|---|
| ignite | approved | owner (chenna) | 2026-12-06 | brief.md 4d01bed, prd.md 4eba41d |
| blueprint | approved | owner (chenna) | 2026-12-06 | architecture.md 3e66ba3, adr/0001-0007 |
| assemble | approved | owner (chenna) | 2026-12-07 | tasks.md 5c628f2 |
| build | in progress | | | |
| test-flight | not started | | | |
| launch | not started | | | |
| orbit | not started | | | |

Vendor and account approvals (owner, 2026-12-06): Cloudflare free account (Workers, Workers AI)
approved as the cloud helper. Paid fallback Sarvam AI is NOT approved yet: ask before use.
Apple Developer Program not approved: iPhone deferred.

## In flight

- none

## Open questions


## Log

- 2026-12-06 Ignite and Blueprint approved in one review (plan doc: https://claude.ai/artifact/6MyAUBYWFpyAAVEKg4nPiv).
- 2026-12-07 First deploy from CI: KV namespaces created, smoke `health ok` and `auth ok`, staging cap probe `429 at request 4` (T2 and T3 done checks pass).
- 2026-12-07 Owner has an Android phone (testing) and an iPhone; iPhone app kept build-ready in CI until a Mac is available.
- 2026-12-07 Assemble approved: 4 milestones, 20 tasks. Owner's first test phrase: "టాబ్లెట్స్ వేసుకోరా" (take your tablets).
- 2026-12-06 Decisions: free tiers only; open source first; Android first, iPhone later; owner uses Windows, no Mac.
