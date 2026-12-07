export interface Env {
  APP_TOKEN: string;
  VERSION: string;
  DAILY_CAP: string;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const token = request.headers.get("X-App-Token");
    if (!env.APP_TOKEN || token !== env.APP_TOKEN) {
      return json({ error: "unauthorized" }, 401);
    }
    return json({ error: "not_found" }, 404);
  },
};
