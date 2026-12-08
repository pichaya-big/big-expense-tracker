// ใส่ค่าเริ่มต้นของระบบ (หมวดหมู่ ช่องทางชำระเงิน งบประมาณตั้งต้น การตั้งค่า) จาก features/finance/data.ts
// ไม่มีรายการหรือเป้าหมายตัวอย่าง และ "ไม่ลบ/ไม่ทับ" ข้อมูลที่มีอยู่ — รันซ้ำได้อย่างปลอดภัย
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";
import { PrismaClient } from "../generated/prisma/client";
import { initialFinanceState } from "../features/finance/data";

config({ path: ".env.local" });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  const data = initialFinanceState;

  // upsert ด้วย update ว่าง = สร้างถ้ายังไม่มี ถ้ามีแล้วไม่แตะต้อง
  const categories = await Promise.all(
    data.categories.map((c) =>
      prisma.category.upsert({
        where: { name: c.name },
        update: {},
        create: { name: c.name, icon: c.icon, tone: c.tone, type: c.type },
      }),
    ),
  );
  const categoryIdByName = new Map(categories.map((c) => [c.name, c.id]));

  await Promise.all(
    data.paymentMethods.map((m) =>
      prisma.paymentMethod.upsert({
        where: { name: m.name },
        update: {},
        create: { name: m.name, icon: m.icon, tone: m.tone, enabled: m.enabled },
      }),
    ),
  );

  await Promise.all(
    data.budgets.map((b) => {
      const categoryId = categoryIdByName.get(b.category);
      if (!categoryId) throw new Error(`Missing category for budget: ${b.category}`);
      return prisma.budget.upsert({
        where: { categoryId },
        update: {},
        create: { categoryId, limit: b.limit },
      });
    }),
  );

  await prisma.preferences.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      currency: data.preferences.currency,
      dateFormat: data.preferences.dateFormat,
      budgetAlert: data.preferences.budgetAlert,
      weeklySummary: data.preferences.weeklySummary,
    },
  });

  console.log(
    `Seeded defaults: ${data.categories.length} categories, ${data.paymentMethods.length} payment methods, ` +
      `${data.budgets.length} budgets, preferences`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
