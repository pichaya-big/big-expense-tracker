"use server";

import { redirect } from "next/navigation";
import { isAllowedEmail } from "@/lib/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface LoginState {
  error?: string;
}

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "กรอกอีเมลและรหัสผ่าน" };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  // ข้อความเดียวกันทุกกรณี ไม่บอกว่าอีเมลมีอยู่ในระบบหรือไม่
  if (error || !data.user) return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };

  if (!isAllowedEmail(data.user.email)) {
    await supabase.auth.signOut();
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }

  redirect("/");
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
