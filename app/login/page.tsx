import type { Metadata } from "next";
import { BrandMark } from "@/components/layout/brand-mark";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-gutter-md">
      <div className="flex w-full max-w-sm flex-col gap-gutter-lg">
        <BrandMark subtitle="บัญชีส่วนตัว" className="justify-center" />
        <Card>
          <h1 className="mb-gutter-md font-headline text-headline-md text-on-surface">เข้าสู่ระบบ</h1>
          <LoginForm />
        </Card>
      </div>
    </main>
  );
}
