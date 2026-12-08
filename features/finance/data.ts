import type { FinanceState } from "./types";

/**
 * ค่าเริ่มต้นของระบบ: หมวดหมู่ ช่องทางชำระเงิน งบประมาณตั้งต้น และการตั้งค่า
 * ไม่มีรายการรายรับ-รายจ่ายหรือเป้าหมายตัวอย่าง — ข้อมูลจริงมาจากที่ผู้ใช้บันทึกเอง
 *
 * ใช้เป็น (1) ข้อมูลตั้งต้นของ `npm run db:seed` และ (2) โหมดไม่มี DB (ไม่ได้ตั้ง DATABASE_URL)
 */
export const initialFinanceState: FinanceState = {
  profile: { name: "", avatar: null },
  transactions: [],
  categories: [
    { id: 1, name: "อาหารและเครื่องดื่ม", icon: "restaurant", tone: "success", type: "expense" },
    { id: 2, name: "เดินทาง", icon: "directions_subway", tone: "tertiary", type: "expense" },
    { id: 3, name: "บิลและที่พัก", icon: "home", tone: "primary", type: "expense" },
    { id: 4, name: "ช้อปปิ้ง", icon: "shopping_bag", tone: "warning", type: "expense" },
    { id: 101, name: "เงินเดือนประจำ", icon: "work", tone: "success", type: "income" },
    { id: 102, name: "งานฟรีแลนซ์", icon: "design_services", tone: "tertiary", type: "income" },
    { id: 103, name: "ดอกเบี้ยและปันผล", icon: "trending_up", tone: "primary", type: "income" },
  ],
  budgets: [
    { category: "ช้อปปิ้ง", limit: 4000 },
    { category: "บิลและที่พัก", limit: 5000 },
    { category: "เดินทาง", limit: 2500 },
    { category: "อาหารและเครื่องดื่ม", limit: 4500 },
  ],
  goals: [],
  paymentMethods: [
    { id: 1, name: "โอนผ่าน K PLUS", icon: "account_balance", tone: "success", enabled: true },
    { id: 2, name: "พร้อมเพย์", icon: "qr_code_scanner", tone: "tertiary", enabled: true },
    { id: 3, name: "บัตรเครดิต", icon: "credit_card", tone: "primary", enabled: true },
    { id: 4, name: "เงินสด", icon: "payments", tone: "warning", enabled: true },
  ],
  preferences: {
    currency: "THB",
    dateFormat: "TH",
    budgetAlert: true,
    weeklySummary: true,
  },
};
