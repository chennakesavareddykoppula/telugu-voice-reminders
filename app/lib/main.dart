import 'package:material_ui/material_ui.dart';

void main() {
  runApp(const TeluguRemindersApp());
}

class TeluguRemindersApp extends StatelessWidget {
  const TeluguRemindersApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Telugu Reminders',
      theme: ThemeData(colorSchemeSeed: Colors.deepOrange),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Telugu Reminders')),
      body: const Center(child: Text('Telugu Reminders')),
    );
  }
}
