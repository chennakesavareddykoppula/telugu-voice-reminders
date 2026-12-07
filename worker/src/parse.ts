import { SCHEDULE_JSON_SCHEMA, validateSchedule, type Schedule } from "./schedule";

export const STT_MODEL = "@cf/openai/whisper-large-v3-turbo";
// Models the caller may pick (eval compares them); the first is the default.
// Llama 3.3 70B scored 10 of 10 on the written eval phrases (2026-12-07). Others tried:
// Llama 3.1 8B and Qwen3 30B were retired by Cloudflare; Gemma 4 26B returned nothing in 20 s.
export const LLM_MODELS = ["@cf/meta/llama-3.3-70b-instruct-fp8-fast"] as const;
const MAX_AUDIO_BASE64 = 2_000_000; // about 1.5 MB of audio, far more than a 30 s clip

// Words reminders use most, spelled right, so Whisper leans towards them (it misheard
// శనివారం as "సేనవారు" and ఎనిమిది as "ఎనవిది" on the owner's clips).
export const STT_HINT =
  "గుర్తు చేయి. ప్రతి రోజు, రోజూ, ఈ రోజు, రేపు. సోమవారం, మంగళవారం, బుధవారం, గురువారం, శుక్రవారం, శనివారం, ఆదివారం. " +
  "ఉదయం, మధ్యాహ్నం, సాయంత్రం, రాత్రి. ఒకటి, రెండు, మూడు, నాలుగు, ఐదు, ఆరు, ఏడు, ఎనిమిది, తొమ్మిది, పది, పదకొండు, పన్నెండు గంటలకి. " +
  "ఇరవై, ముప్పై, నలభై నిమిషాల తర్వాత. ప్రతి గంటకి, ప్రతి రెండు గంటలకి. పుట్టినరోజు, పెళ్లి రోజు, ప్రతి సంవత్సరం. " +
  "జనవరి, ఫిబ్రవరి, మార్చి, ఏప్రిల్, మే, జూన్, జూలై, ఆగస్టు, సెప్టెంబర్, అక్టోబర్, నవంబర్, డిసెంబర్. టాబ్లెట్స్, విటమిన్ D, నీళ్లు.";

export interface AiLike {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

export interface ParseRequest {
  audio?: string; // base64 audio (m4a, mp3, wav, ...)
  text?: string; // already-typed text: skips speech to text
  now: string; // phone's local time, "YYYY-MM-DDTHH:MM"
  model?: string;
  debug?: boolean; // eval only: adds the model's raw reply and any error
}

export type ParseResult =
  | { status: 200; body: { text: string; schedule: Schedule | null; debug?: unknown } }
  | { status: 400 | 502; body: { error: string } };

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const NOW = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;

function addMinutes(now: string, minutes: number): { date: string; time: string } {
  const m = NOW.exec(now)!;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + minutes * 60_000);
  const iso = d.toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

function weekdayOf(date: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  return WEEKDAYS[(new Date(Date.UTC(y, mo - 1, d)).getUTCDay() + 6) % 7];
}

export function systemPrompt(now: string): string {
  const today = now.slice(0, 10);
  const tomorrow = addMinutes(now, 24 * 60).date;
  return `You turn a spoken reminder (Telugu, English, or a mix) into JSON.
Now: ${today} (${weekdayOf(today)}) ${now.slice(11, 16)}. Tomorrow: ${tomorrow} (${weekdayOf(tomorrow)}).
Fields:
- title: short reminder text in the speaker's language, without the time words.
- kind: "once", "hourly", "daily", "weekly" or "yearly".
- time: "HH:MM" 24-hour. Always include it (use "09:00" if no time is said, except for hourly). ఉదయం = morning, మధ్యాహ్నం = afternoon, సాయంత్రం = evening (add 12 to 1-8), రాత్రి = night (add 12 to 6-11).
- once: date "YYYY-MM-DD" and time; ఈ రోజు / ఇరోజు = today (${today}), రేపు = tomorrow; for "in N minutes/hours" (N నిమిషాల/గంటల తర్వాత) give in_minutes instead.
- weekly: weekday 1=Monday ... 6=Saturday (శనివారం), 7=Sunday (ఆదివారం).
- yearly (birthday పుట్టినరోజు, anniversary పెళ్లి రోజు, every year ప్రతి సంవత్సరం): date "MM-DD", time "09:00" if not said, eve_alert true only if a day before is asked for (ఒక రోజు ముందు), otherwise false.
- hourly (every hour ప్రతి గంటకి, every N hours): interval_hours, window_start and window_end "HH:MM" if said.
- daily (every day రోజూ / ప్రతి రోజు): time.
Telugu months: జనవరి 01, ఫిబ్రవరి 02, మార్చి 03, ఏప్రిల్ 04, మే 05, జూన్ 06, జూలై 07, ఆగస్టు 08, సెప్టెంబర్ 09, అక్టోబర్ 10, నవంబర్ 11, డిసెంబర్ 12.
Example: "ప్రతి శనివారం ఉదయం 8 గంటలకి విటమిన్ D" -> {"title":"విటమిన్ D","kind":"weekly","weekday":6,"time":"08:00"}
Example: "రేపు సాయంత్రం 6కి అమ్మకి ఫోన్" -> {"title":"అమ్మకి ఫోన్","kind":"once","date":"${tomorrow}","time":"18:00"}
The text comes from speech recognition and may be misspelled; read it by how it sounds.
For example "సేనవారు" is శనివారం (6), "ఎనవిది" is ఎనిమిది (8), "వదయం" is ఉదయం, "ముప్పే" is ముప్పై (30), "తొమిది" is తొమ్మిది (9).
Reply with the JSON object only.`;
}

const SCHEMA = {
  ...SCHEDULE_JSON_SCHEMA,
  properties: { ...SCHEDULE_JSON_SCHEMA.properties, in_minutes: { type: "integer" } },
  required: ["title", "kind", "time"],
};

function readModelJson(out: unknown): unknown {
  const r = (out as { response?: unknown })?.response;
  if (r && typeof r === "object") return r;
  if (typeof r === "string") {
    const s = r.indexOf("{");
    const e = r.lastIndexOf("}");
    if (s >= 0 && e > s) {
      try {
        return JSON.parse(r.slice(s, e + 1));
      } catch {
        return null;
      }
    }
  }
  return null;
}

/** Turns model output into a valid Schedule or null. Resolves in_minutes against now. */
export function toSchedule(raw: unknown, now: string): Schedule | null {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const x = { ...(raw as Record<string, unknown>) };
    const n = x.in_minutes;
    if (x.kind === "once" && typeof n === "number" && Number.isInteger(n) && n > 0 && n <= 7 * 24 * 60) {
      Object.assign(x, addMinutes(now, n));
    }
    delete x.in_minutes;
    // A birthday said without a time rings at 09:00 (the prompt asks for this; models sometimes leave it out).
    if (x.kind === "yearly" && x.time == null) x.time = "09:00";
    return validateSchedule(x);
  }
  return null;
}

export async function parseReminder(ai: AiLike, req: ParseRequest): Promise<ParseResult> {
  if (!req || typeof req.now !== "string" || !NOW.test(req.now)) return { status: 400, body: { error: "bad_now" } };
  const model = req.model ?? LLM_MODELS[0];
  if (!(LLM_MODELS as readonly string[]).includes(model)) return { status: 400, body: { error: "bad_model" } };

  let text: string;
  if (typeof req.audio === "string" && req.audio.length > 0) {
    if (req.audio.length > MAX_AUDIO_BASE64) return { status: 400, body: { error: "audio_too_large" } };
    try {
      const stt = (await ai.run(STT_MODEL, {
        audio: req.audio,
        task: "transcribe",
        language: "te",
        vad_filter: true,
        initial_prompt: STT_HINT,
      })) as {
        text?: string;
      };
      text = (stt?.text ?? "").trim();
    } catch {
      return { status: 502, body: { error: "speech_failed" } };
    }
  } else if (typeof req.text === "string" && req.text.trim()) {
    text = req.text.trim().slice(0, 500);
  } else {
    return { status: 400, body: { error: "no_input" } };
  }
  if (!text) return { status: 200, body: { text, schedule: null } };

  const messages = [
    { role: "system", content: systemPrompt(req.now) },
    { role: "user", content: text },
  ];
  const errors: string[] = [];
  let out: unknown = null;
  // JSON mode first; if the model cannot meet the schema, ask again without it and read the JSON from the text.
  for (const extra of [{ response_format: { type: "json_schema", json_schema: SCHEMA } }, {}]) {
    try {
      out = await ai.run(model, { messages, temperature: 0, max_tokens: 400, ...extra });
      if (readModelJson(out)) break;
    } catch (e) {
      errors.push(String((e as Error)?.message ?? e).slice(0, 300));
      out = null;
    }
  }
  const raw = readModelJson(out);
  const body: { text: string; schedule: Schedule | null; debug?: unknown } = { text, schedule: toSchedule(raw, req.now) };
  if (req.debug === true) body.debug = { raw, errors };
  return { status: 200, body };
}
