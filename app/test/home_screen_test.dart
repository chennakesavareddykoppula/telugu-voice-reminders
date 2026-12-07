import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:telugu_reminders/health.dart';
import 'package:telugu_reminders/main.dart';

void main() {
  testWidgets('shows Connected and schedules the test alarm 1 minute ahead',
      (tester) async {
    DateTime? scheduled;
    final now = DateTime(2026, 12, 7, 9, 0);
    await tester.pumpWidget(MaterialApp(
      home: HomeScreen(
        checkHelper: () async => HealthStatus.connected,
        scheduleTestAlarm: (at) async => scheduled = at,
        clock: () => now,
      ),
    ));
    await tester.pumpAndSettle();
    expect(find.text('Connected'), findsOneWidget);

    await tester.tap(find.byKey(const Key('test-alarm-button')));
    await tester.pumpAndSettle();
    expect(scheduled, now.add(const Duration(minutes: 1)));
    expect(find.textContaining('09:01'), findsOneWidget);
  });

  testWidgets('shows Not connected when the helper is unreachable',
      (tester) async {
    await tester.pumpWidget(MaterialApp(
      home: HomeScreen(
        checkHelper: () async => HealthStatus.offline,
        scheduleTestAlarm: (_) async {},
      ),
    ));
    await tester.pumpAndSettle();
    expect(find.text('Not connected'), findsOneWidget);
  });

  testWidgets('says so when the alarm cannot be set', (tester) async {
    await tester.pumpWidget(MaterialApp(
      home: HomeScreen(
        checkHelper: () async => HealthStatus.connected,
        scheduleTestAlarm: (_) async => throw Exception('permission denied'),
      ),
    ));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('test-alarm-button')));
    await tester.pumpAndSettle();
    expect(find.textContaining('Could not set the alarm'), findsOneWidget);
  });
}
