# Telugu Voice Reminders 🔔🗣️

A cross-platform reminder app for **iPhone and Android** that speaks reminders aloud **in Telugu**, ideally in your own recorded voice.

> **Status:** Building milestone 1 (Android first). Plan and tasks: [docs/orbit](docs/orbit/).

## Why
Phone assistants can take reminders, but none of them reads reminders back in Telugu. This app does.

## Features (v1)
- 🎙️ **Add reminders by voice**, in Telugu, English, or a mix
- 🗣️ **Spoken in Telugu** when they fire, using your own recordings
- 🔁 **Flexible repeats**: yearly, weekly, daily, and hourly
- 🔕 **Alert modes**: silent, voice, or ringtone
- 📱 **Works offline**: reminders are stored on the phone

### Example reminders
| Reminder | Repeat |
|---|---|
| A friend's birthday | Every year |
| Take Vitamin D | Every Saturday morning |
| Drink water | Every hour |

## Tech stack
| Part | Choice | Why |
|---|---|---|
| App | Flutter | One codebase for iPhone and Android |
| Speech-to-text | Whisper (open source) | Understands Telugu |
| Understanding reminders | Open model on Cloudflare Workers AI | Free tier |
| Voice | Your own Telugu recordings | Personal and natural |
| Alarms | iOS AlarmKit, Android exact alarms | Rings reliably, even on silent |
| Storage | On-phone database | Private, works offline |

**Budget:** free tiers only.

## Roadmap
- [x] Research existing apps
- [x] Choose stack and architecture
- [x] Approve brief and architecture
- [x] Break down tasks ([tasks.md](docs/orbit/tasks.md))
- [ ] M1: skeleton, test alarm on silent, Telugu speech test
- [ ] Build v1 (test-first)
- [ ] Install on iPhone and Android

## Author
**Chenna Kesava Reddy Koppula**: [@chennakesavareddykoppula](https://github.com/chennakesavareddykoppula)
