import type { FinanceState } from "./types";

/** Seed data taken from the Tungjai design (December 2569). */
export const initialFinanceState: FinanceState = {
  transactions: [
    { id: 1, date: "1 ธ.ค. 69", title: "กาแฟลาเต้เย็น + ครัวซองต์", category: "อาหารและเครื่องดื่ม", type: "expense", amount: 165, method: "พร้อมเพย์", note: "ร้านกาแฟหน้าออฟฟิศ" },
    { id: 2, date: "1 ธ.ค. 69", title: "เติมเงินบัตรรถไฟฟ้า BTS รายเดือน", category: "เดินทาง", type: "expense", amount: 1200, method: "บัตรเครดิต", note: "แพ็กเกจ 30 วัน" },
    { id: 3, date: "30 พ.ย. 69", title: "เงินเดือนประจำเดือน พ.ย.", category: "เงินเดือนประจำ", type: "income", amount: 52000, method: "โอนผ่าน K PLUS", note: "บัญชีเงินเดือนหลัก" },
    { id: 4, date: "30 พ.ย. 69", title: "ค่าอินเทอร์เน็ตบ้าน AIS Fibre", category: "บิลและที่พัก", type: "expense", amount: 640.5, method: "โอนผ่าน K PLUS", note: "หักอัตโนมัติรายเดือน" },
    { id: 5, date: "29 พ.ย. 69", title: "รายได้เสริมออกแบบโลโก้ร้าน", category: "งานฟรีแลนซ์", type: "income", amount: 6500, method: "พร้อมเพย์", note: "งานฟรีแลนซ์ลูกค้าประจำ" },
    { id: 6, date: "28 พ.ย. 69", title: "ค่าน้ำ-ค่าไฟ คอนโด", category: "บิลและที่พัก", type: "expense", amount: 2450, method: "โอนผ่าน K PLUS", note: "รอบบิลพฤศจิกายน" },
    { id: 7, date: "27 พ.ย. 69", title: "มื้อเย็นชาบูกับเพื่อน", category: "อาหารและเครื่องดื่ม", type: "expense", amount: 890, method: "พร้อมเพย์", note: "หาร 3 คน" },
    { id: 8, date: "25 พ.ย. 69", title: "เสื้อเชิ้ตทำงาน Uniqlo", category: "ช้อปปิ้ง", type: "expense", amount: 3234, method: "บัตรเครดิต", note: "โปรโมชันลดปลายเดือน" },
  ],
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
  goals: [
    { id: 1, title: "เงินสำรองฉุกเฉิน 6 เดือน", saved: 120000, target: 180000, deadline: "มิ.ย. 2570" },
    { id: 2, title: "ทริปญี่ปุ่นปลายปี 2570", saved: 45000, target: 80000, deadline: "พ.ย. 2570" },
    { id: 3, title: "อัปเกรด MacBook ทำงาน", saved: 20000, target: 40000, deadline: "มี.ค. 2570" },
  ],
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
