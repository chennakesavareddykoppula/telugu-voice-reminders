import 'package:alarm/alarm.dart';

const testAlarmTitle = 'టాబ్లెట్స్ వేసుకోరా';

/// The milestone 1 test alarm: plays the Telugu test sound once, rings on silent.
AlarmSettings buildTestAlarm(DateTime at) {
  return AlarmSettings(
    id: 1,
    dateTime: at,
    assetAudioPath: 'assets/sounds/test_te.mp3',
    loopAudio: false,
    vibrate: true,
    androidFullScreenIntent: true,
    volumeSettings: VolumeSettings.fade(
      volume: 0.8,
      fadeDuration: const Duration(seconds: 2),
      volumeEnforced: false,
    ),
    notificationSettings: const NotificationSettings(
      title: testAlarmTitle,
      body: 'Test alarm (tablets veskukora)',
      stopButton: 'ఆపు (Stop)',
    ),
  );
}
