-- รันใน Supabase > SQL Editor หลัง `npm run db:migrate`
--
-- เปิด Row Level Security โดย "ไม่สร้าง policy" = role anon/authenticated (ที่ใช้ publishable key
-- ผ่าน REST API ของ Supabase) อ่านเขียนตารางเหล่านี้ไม่ได้เลย
-- แอปเข้าถึงข้อมูลผ่าน Prisma ด้วยสิทธิ์เจ้าของฐานข้อมูล ซึ่งไม่ถูก RLS กั้น จึงใช้งานได้ตามปกติ

ALTER TABLE "Category"      ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PaymentMethod" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Transaction"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Budget"        ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Goal"          ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Workout"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TrainingSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Preferences"   ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
