/**
 * logger เล็กๆ ไม่พึ่ง dependency: เขียน JSON บรรทัดละรายการไปที่ stdout/stderr (ดูได้ด้วย `docker logs`)
 * ระดับกำหนดด้วย LOG_LEVEL = debug | info | warn | error | silent (ค่าเริ่มต้น info)
 * ห้ามใส่ความลับ (รหัสผ่าน connection string token) ลงใน fields ให้ล็อกแค่ "ตั้งแล้ว/ยังไม่ตั้ง"
 */

export type LogLevel = "debug" | "info" | "warn" | "error" | "silent";

const ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40, silent: 100 };

export function parseLevel(value: string | undefined): LogLevel {
  const level = value?.trim().toLowerCase();
  return level && level in ORDER ? (level as LogLevel) : "info";
}

export type LogFields = Record<string, unknown>;

export interface Logger {
  debug(msg: string, fields?: LogFields): void;
  info(msg: string, fields?: LogFields): void;
  warn(msg: string, fields?: LogFields): void;
  error(msg: string, fields?: LogFields): void;
}

function serializable(value: unknown): unknown {
  return value instanceof Error ? { name: value.name, message: value.message } : value;
}

export function createLogger(level: LogLevel, write: (line: string, level: LogLevel) => void): Logger {
  function emit(at: Exclude<LogLevel, "silent">, msg: string, fields: LogFields = {}) {
    if (ORDER[at] < ORDER[level]) return;
    const extra = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, serializable(v)]));
    write(JSON.stringify({ level: at, time: new Date().toISOString(), msg, ...extra }), at);
  }
  return {
    debug: (msg, fields) => emit("debug", msg, fields),
    info: (msg, fields) => emit("info", msg, fields),
    warn: (msg, fields) => emit("warn", msg, fields),
    error: (msg, fields) => emit("error", msg, fields),
  };
}

/** logger ของแอป อ่าน LOG_LEVEL ตอนโหลดโมดูล */
export const logger: Logger = createLogger(parseLevel(process.env.LOG_LEVEL), (line, level) => {
  if (level === "error" || level === "warn") console.error(line);
  else console.log(line);
});
