import 'dart:io' show Platform;

import 'package:alarm/alarm.dart';
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:permission_handler/permission_handler.dart';

import 'health.dart';
import 'test_alarm.dart';

// Built in by CI from the WORKER_URL and APP_TOKEN GitHub secrets.
const _workerUrl = String.fromEnvironment('WORKER_URL');
const _appToken = String.fromEnvironment('APP_TOKEN');

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Alarm.init();
  runApp(const TeluguRemindersApp());
}

class TeluguRemindersApp extends StatelessWidget {
  const TeluguRemindersApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Telugu Reminders',
      theme: ThemeData(colorSchemeSeed: Colors.deepOrange),
      home: HomeScreen(
        checkHelper: () => checkHealth(
          http.Client(),
          _workerUrl.isEmpty ? null : Uri.parse(_workerUrl),
          _appToken,
        ),
        scheduleTestAlarm: _scheduleWithPermissions,
      ),
    );
  }
}

Future<void> _scheduleWithPermissions(DateTime at) async {
  // On iPhone the alarm plugin asks for notification permission itself.
  if (Platform.isAndroid) await _askAndroidPermissions();
  await Alarm.set(alarmSettings: buildTestAlarm(at));
}

Future<void> _askAndroidPermissions() async {
  if (await Permission.notification.isDenied) {
    await Permission.notification.request();
  }
  if (await Permission.scheduleExactAlarm.isDenied) {
    // Opens the system page where exact alarms are allowed (Android 12+).
    await Permission.scheduleExactAlarm.request();
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({
    super.key,
    required this.checkHelper,
    required this.scheduleTestAlarm,
    this.clock = DateTime.now,
  });

  final Future<HealthStatus> Function() checkHelper;
  final Future<void> Function(DateTime at) scheduleTestAlarm;
  final DateTime Function() clock;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  HealthStatus? _status;
  String? _scheduledNote;

  @override
  void initState() {
    super.initState();
    widget.checkHelper().then((s) {
      if (mounted) setState(() => _status = s);
    });
  }

  Future<void> _onTestAlarm() async {
    final at = widget.clock().add(const Duration(minutes: 1));
    String note;
    try {
      await widget.scheduleTestAlarm(at);
      final hh = at.hour.toString().padLeft(2, '0');
      final mm = at.minute.toString().padLeft(2, '0');
      note = 'Test alarm set for $hh:$mm';
    } catch (_) {
      note = 'Could not set the alarm. Allow notifications and alarms for this app in Settings, then try again.';
    }
    if (mounted) setState(() => _scheduledNote = note);
  }

  String get _statusText => switch (_status) {
        null => 'Checking…',
        HealthStatus.connected => 'Connected',
        HealthStatus.unauthorized => 'Not connected (wrong app token)',
        HealthStatus.offline => 'Not connected',
      };

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Telugu Reminders')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(children: [
              const Text('Cloud helper: '),
              Text(_statusText, key: const Key('helper-status')),
            ]),
            const SizedBox(height: 32),
            const Text(testAlarmTitle, style: TextStyle(fontSize: 24)),
            const SizedBox(height: 12),
            FilledButton(
              key: const Key('test-alarm-button'),
              onPressed: _onTestAlarm,
              child: const Text('Ring a test alarm in 1 minute'),
            ),
            if (_scheduledNote != null) ...[
              const SizedBox(height: 12),
              Text(_scheduledNote!),
            ],
            const SizedBox(height: 24),
            const Text('Tip: put the phone on silent first. It should still ring.'),
          ],
        ),
      ),
    );
  }
}
