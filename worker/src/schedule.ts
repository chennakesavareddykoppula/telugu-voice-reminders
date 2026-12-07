// The schedule the model must return. Anything that does not match is refused (never saved).
export type Kind = "once" | "hourly" | "daily" | "weekly" | "yearly";

export interface Schedule {
  title: string;
  kind: Kind;
  time?: string; // "HH:MM", 24-hour; not used by hourly
  date?: string; // once: "YYYY-MM-DD"; yearly: "MM-DD"
  weekday?: number; // weekly: 1 = Monday ... 7 = Sunday
  interval_hours?: number; // hourly: 1-12
  window_start?: string; // hourly: "HH:MM"
  window_end?: string; // hourly: "HH:MM"
  eve_alert?: boolean; // yearly: also ring at 20:00 the evening before
}

const KINDS: Kind[] = ["once", "hourly", "daily", "weekly", "yearly"];
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

function validDate(y: number, m: number, d: number): boolean {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Returns a clean Schedule, or null when the input breaks any rule. */
export function validateSchedule(input: unknown): Schedule | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const x = input as Record<string, unknown>;
  const title = typeof x.title === "string" ? x.title.trim() : "";
  if (!title || title.length > 100) return null;
  if (!KINDS.includes(x.kind as Kind)) return null;
  const kind = x.kind as Kind;
  const out: Schedule = { title, kind };

  const time = (k: string) => (typeof x[k] === "string" && HHMM.test(x[k] as string) ? (x[k] as string) : null);

  if (kind === "hourly") {
    const n = x.interval_hours ?? 1;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 12) return null;
    const ws = x.window_start == null ? "09:00" : time("window_start");
    const we = x.window_end == null ? "21:00" : time("window_end");
    if (!ws || !we || ws >= we) return null;
    return { ...out, interval_hours: n, window_start: ws, window_end: we };
  }

  const t = time("time");
  if (!t) return null;
  out.time = t;

  if (kind === "once") {
    const m = typeof x.date === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(x.date) : null;
    if (!m || !validDate(+m[1], +m[2], +m[3])) return null;
    out.date = x.date as string;
  } else if (kind === "weekly") {
    const w = x.weekday;
    if (typeof w !== "number" || !Number.isInteger(w) || w < 1 || w > 7) return null;
    out.weekday = w;
  } else if (kind === "yearly") {
    const m = typeof x.date === "string" ? /^(\d{2})-(\d{2})$/.exec(x.date) : null;
    if (!m || !validDate(2024, +m[1], +m[2])) return null; // 2024 is a leap year, so 02-29 is allowed
    out.date = x.date as string;
    out.eve_alert = x.eve_alert === true;
  }
  return out;
}

/** JSON Schema handed to the model (Workers AI JSON mode). */
export const SCHEDULE_JSON_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    kind: { type: "string", enum: KINDS },
    time: { type: "string" },
    date: { type: "string" },
    weekday: { type: "integer" },
    interval_hours: { type: "integer" },
    window_start: { type: "string" },
    window_end: { type: "string" },
    eve_alert: { type: "boolean" },
  },
  required: ["title", "kind"],
};
