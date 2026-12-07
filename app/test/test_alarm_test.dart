import 'package:flutter_test/flutter_test.dart';
import 'package:telugu_reminders/test_alarm.dart';

void main() {
  test('test alarm plays the Telugu test sound once, with vibration', () {
    final at = DateTime(2026, 12, 7, 9, 30);
    final s = buildTestAlarm(at);
    expect(s.id, 1);
    expect(s.dateTime, at);
    expect(s.assetAudioPath, 'assets/sounds/test_te.mp3');
    expect(s.loopAudio, false);
    expect(s.vibrate, true);
    expect(s.notificationSettings.title, 'టాబ్లెట్స్ వేసుకోరా');
    expect(s.notificationSettings.stopButton, isNotNull);
  });
}
