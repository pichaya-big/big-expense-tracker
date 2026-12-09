import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * ระบบนี้เป็นระบบส่วนตัว: ไม่เปิดให้สมัคร (ปิด sign-ups ใน Supabase) และถ้าตั้ง ALLOWED_EMAIL
 * จะยอมเฉพาะอีเมลนั้น เป็นชั้นป้องกันเสริม เผื่อมีคนสมัครผ่าน API ของ Supabase ตรงๆ ได้
 */
export function isAllowedEmail(email: string | null | undefined): boolean {
  const allowed = process.env.ALLOWED_EMAIL?.trim().toLowerCase();
  // ใน production ต้องตั้ง ALLOWED_EMAIL เสมอ ถ้าลืมตั้งจะปฏิเสธทุกคน (fail-closed)
  if (!allowed) return process.env.NODE_ENV !== "production";
  return email?.trim().toLowerCase() === allowed;
}

/**
 * ผู้ใช้ที่ล็อกอินอยู่และได้รับอนุญาต หรือ null
 * ใช้ getUser() (ถามเซิร์ฟเวอร์ Auth ตรวจ token จริง) ไม่เชื่อ cookie อย่างเดียว
 */
export async function getAllowedUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user || !isAllowedEmail(user.email)) return null;
  return user;
}

/** สำหรับ Server Component: ไม่ได้ล็อกอินให้เด้งไปหน้า login */
export async function requireUser(): Promise<User> {
  const user = await getAllowedUser();
  if (!user) redirect("/login");
  return user;
}
