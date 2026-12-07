# Architecture: Telugu Voice Reminders

Full write-up with diagram, costs and risks: https://claude.ai/artifact/6MyAUBYWFpyAAVEKg4nPiv

## Parts

- **App (Flutter, Android first)**: hold-to-speak recorder, confirm screen, reminder list,
  on-phone database, alarm scheduler (`alarm` plugin for ringtone and voice, local
  notifications for silent), own Telugu recordings stored as files.
- **Cloud helper (Cloudflare Worker)**: `GET /v1/health`, `POST /v1/parse` (audio in, text and a
  schedule JSON out). Checks the app token, counts requests per day (cap 200), calls Workers AI.
- **Workers AI (free 10,000 units a day)**: Whisper large-v3-turbo for speech to text; an
  open-weight instruction model that returns the schedule JSON.

## Flow

1 hold to speak -> 2 Worker -> 3 Whisper, then the model -> 4 confirm on screen -> 5 saved on the
phone with the owner's recording -> 6 alarm fires, offline.

## Model guardrails

The model's output must validate against the schedule schema (kind, time, weekday, date,
interval_hours, window_start, window_end, title). Invalid output is never saved: the confirm
screen opens with empty fields. Eval bar: at least 8 of 10 Telugu sample phrases parse right.

## Failure modes

| Failure | Detection | Recovery |
|---|---|---|
| Whisper misreads Telugu | Eval set below bar (T5) | Owner approves Sarvam fallback, or types the reminder |
| Daily cap reached | Worker returns 429 | App says "try again tomorrow or type it" |
| No internet while adding | Request fails | Recording queued and sent later |
| Alarm killed by battery saver | Missed-alarm self-check (T20) | Exact-alarm permission prompt and battery exemption steps |
| Phone restarts | Boot receiver | All reminders scheduled again (N4) |
| Worker down | Scheduled health check opens an issue | Redeploy last good tag |

## Screens

Reminder list; hold to speak; confirm and edit; record my voice; settings.
