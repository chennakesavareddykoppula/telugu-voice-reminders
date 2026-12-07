import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:telugu_reminders/main.dart';

void main() {
  testWidgets('app shows its title', (tester) async {
    await tester.pumpWidget(const TeluguRemindersApp());
    expect(find.text('Telugu Reminders'), findsWidgets);
    final app = tester.widget<MaterialApp>(find.byType(MaterialApp));
    expect(app.title, 'Telugu Reminders');
  });
}
