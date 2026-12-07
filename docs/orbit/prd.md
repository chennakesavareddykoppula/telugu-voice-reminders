# PRD: Telugu Voice Reminders

| ID | Requirement | Acceptance check |
|---|---|---|
| R1 | Add a reminder by holding a button and speaking Telugu, English or a mix | "ప్రతి శనివారం ఉదయం 8కి Vitamin D" becomes Saturdays 08:00, shown for confirmation |
| R2 | Repeat once, every N hours within a window, daily, weekly or yearly | Water every hour 09:00-21:00 fires 13 times a day (09:00 and 21:00 included, nothing at 21:01 or later); a birthday fires each year, 29 Feb falls back to 28 Feb |
| R3 | Modes per reminder: silent, ringtone, voice | Silent posts a notification only; ringtone and voice ring with the phone on silent |
| R4 | Voice mode plays the owner's own Telugu recording (max 30 s) | A 30 s clip plays; a 31 s clip is refused at recording time |
| R5 | Saved reminders fire with no internet | In airplane mode a saved reminder rings on time |
| R6 | Edit, pause, delete; snooze 10 min; mark done | Snooze moves it 10 min; done stops only the current occurrence |
| R7 | Optional early alert for yearly reminders | A birthday can also fire at 20:00 the evening before |
| N1 | Running cost $0: Cloudflare free plan, no card on file | The cloud helper refuses more than 200 requests a day (201st gets HTTP 429) |
| N2 | Cloud keys never in the app or the repo | The APK holds one shared app token, revoked by rotating it; Cloudflare credentials only in GitHub secrets |
| N3 | Adding a reminder takes under 15 s end to end | Speech to confirmation screen under 8 s for a 10 s clip |
| N4 | Reminders survive a phone restart and app update | After reboot every enabled reminder is scheduled again |

**Success.** Over 4 weeks: no missed birthday, all Saturday Vitamin D reminders, 95% of hourly
water reminders on time.
