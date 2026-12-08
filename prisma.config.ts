import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Prisma CLI อ่าน .env โดยอัตโนมัติ แต่ไม่อ่าน .env.local จึงโหลดเอง
config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // CLI (migrate) ใช้การเชื่อมต่อตรงของ Supabase (port 5432)
    // ไม่ใช้ env() เพราะจะ throw ตอน `prisma generate` ใน Docker build ที่ไม่มี DIRECT_URL
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
