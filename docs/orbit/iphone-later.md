# iPhone: what is ready and what to do when you have a Mac

**Ready now.** The project includes the iPhone app (`app/ios/`), set up for the alarm plugin
(background audio, background checks, microphone message). Every pull request builds it on
GitHub's free Mac machines (`ios` job in CI), so it keeps compiling while Android is built.

**Not possible yet without a Mac:** installing on an iPhone. Apple only lets an app be signed and
installed from Xcode on a Mac, or through TestFlight with a paid Apple Developer account ($99 a year).

## When you get a Mac (about 1 hour the first time)

1. Install **Xcode** from the Mac App Store and open it once to finish setup.
2. Install **Flutter**: https://docs.flutter.dev/get-started/install/macos (choose iOS). Use version
   3.50.2 or newer.
3. Open Terminal and run:
   ```bash
   git clone https://github.com/chennakesavareddykoppula/telugu-voice-reminders.git
   cd telugu-voice-reminders/app
   open ios/Runner.xcworkspace
   ```
4. In Xcode: select **Runner** → **Signing & Capabilities** → **Team** → **Add an Account** and sign
   in with your Apple ID. Change **Bundle Identifier** to something unique, for example
   `dev.telugureminders.chenna`.
5. Plug your iPhone into the Mac with a cable. On the iPhone: **Settings → Privacy & Security →
   Developer Mode → On** (it restarts).
6. Back in Terminal, in `telugu-voice-reminders/app`, run (Claude will give you the token value):
   ```bash
   flutter run --release --dart-define-from-file=config/app.json --dart-define=APP_TOKEN=<token>
   ```
7. On the iPhone: **Settings → General → VPN & Device Management** → trust your Apple ID.

With a free Apple ID the app must be re-installed every 7 days (repeat step 6). With the paid
Apple Developer Program ($99 a year) Claude can set up TestFlight so it installs like a normal app.

## Known differences on iPhone

- The `alarm` plugin rings through background audio on iPhone. It is reliable while the app is
  running in the background, but iOS can stop it if the app is force-closed. Apple's AlarmKit
  (iOS 26+) is the stronger option and is planned as an iPhone task once a Mac is available.
- Notification permission is asked by the alarm plugin itself on iPhone.
