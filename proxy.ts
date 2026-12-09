import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * ด่านแรก: รีเฟรช session ของ Supabase และเด้งคนที่ยังไม่ล็อกอินไป /login
 * เป็นแค่การเช็กแบบเร็ว (อ่าน JWT) — การตรวจจริงอยู่ใน layout และ Server Action
 * ถ้ายังไม่ตั้งค่า Supabase (โหมดสาธิตที่ไม่มี DB) จะปล่อยผ่าน
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const { data } = await supabase.auth.getClaims();

  if (!data?.claims && request.nextUrl.pathname !== "/login") {
    const redirect = NextResponse.redirect(new URL("/login", request.url));
    // เก็บ cookie ที่เพิ่งถูกรีเฟรช/ล้าง ไปกับ response ที่เด้งด้วย
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  }

  return response;
}

export const config = {
  matcher: [
    // ไม่รันกับไฟล์ static / รูป / favicon / manifest (browser ดึง manifest โดยไม่ส่ง cookie
    // ถ้าโดนเด้งไป /login จะติดตั้งแอปไม่ได้)
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
