import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:telugu_reminders/health.dart';

void main() {
  final base = Uri.parse('https://helper.test');

  test('connected when the helper answers ok', () async {
    final client = MockClient((req) async {
      expect(req.url.path, '/v1/health');
      expect(req.headers['X-App-Token'], 'tok');
      return http.Response('{"ok":true,"version":"abc"}', 200);
    });
    expect(await checkHealth(client, base, 'tok'), HealthStatus.connected);
  });

  test('unauthorized on 401', () async {
    final client = MockClient((_) async => http.Response('{}', 401));
    expect(await checkHealth(client, base, 'bad'), HealthStatus.unauthorized);
  });

  test('offline when the request fails', () async {
    final client = MockClient((_) async => throw http.ClientException('no net'));
    expect(await checkHealth(client, base, 'tok'), HealthStatus.offline);
  });

  test('offline when no helper address is built in', () async {
    final client = MockClient((_) async => http.Response('{"ok":true}', 200));
    expect(await checkHealth(client, null, 'tok'), HealthStatus.offline);
  });
}
