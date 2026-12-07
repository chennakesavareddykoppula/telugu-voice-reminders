import 'package:http/http.dart' as http;

enum HealthStatus { connected, unauthorized, offline }

/// Asks the cloud helper whether it is reachable and accepts our app token.
Future<HealthStatus> checkHealth(
  http.Client client,
  Uri? base,
  String token,
) async {
  if (base == null) return HealthStatus.offline;
  try {
    final res = await client
        .get(base.resolve('/v1/health'), headers: {'X-App-Token': token})
        .timeout(const Duration(seconds: 10));
    if (res.statusCode == 200) return HealthStatus.connected;
    if (res.statusCode == 401) return HealthStatus.unauthorized;
    return HealthStatus.offline;
  } catch (_) {
    return HealthStatus.offline;
  }
}
