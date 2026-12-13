import type { Instrumentation } from "next";

const present = (name: string) => (process.env[name]?.trim() ? "set" : "missing");

/** รันครั้งเดียวตอนเซิร์ฟเวอร์เริ่ม: ล็อกว่าตัวแปรสำคัญ "ตั้งแล้ว/ยังไม่ตั้ง" (ไม่ล็อกค่า) */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logger } = await import("@/lib/logger");
  logger.info("server starting", {
    version: process.env.NEXT_PUBLIC_APP_VERSION ?? "unknown",
    nodeEnv: process.env.NODE_ENV,
    DATABASE_URL: present("DATABASE_URL"),
    ALLOWED_EMAIL: present("ALLOWED_EMAIL"),
    NEXT_PUBLIC_SUPABASE_URL: present("NEXT_PUBLIC_SUPABASE_URL"),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: present("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    UPLOAD_DIR: process.env.UPLOAD_DIR ?? "(default ./uploads)",
    LOG_LEVEL: process.env.LOG_LEVEL ?? "(default info)",
  });
}

/** ทุก error ฝั่งเซิร์ฟเวอร์ (หน้า, route, server action) ถูกล็อกที่นี่ */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logger } = await import("@/lib/logger");
  logger.error("request failed", {
    err,
    digest: typeof err === "object" && err !== null && "digest" in err ? String(err.digest) : undefined,
    path: request.path,
    method: request.method,
    routePath: context.routePath,
    routeType: context.routeType,
  });
};
