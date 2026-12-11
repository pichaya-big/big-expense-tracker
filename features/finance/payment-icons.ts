/**
 * ไอคอนที่ช่องทางชำระเงินเลือกได้ (ชื่อ Material Symbols)
 * เก็บไว้ไฟล์แยกเพราะ actions.ts เป็น "use server" ซึ่ง export ค่าที่ไม่ใช่ฟังก์ชันไม่ได้
 * ฝั่งเซิร์ฟเวอร์ตรวจค่าด้วยรายการนี้ด้วย จึงรับเฉพาะชื่อที่อยู่ในรายการ
 */
export const PAYMENT_ICONS = [
  { name: "account_balance", label: "ธนาคาร" },
  { name: "account_balance_wallet", label: "กระเป๋าเงิน" },
  { name: "wallet", label: "วอลเล็ต" },
  { name: "credit_card", label: "บัตรเครดิต" },
  { name: "payments", label: "เงินสด" },
  { name: "qr_code_scanner", label: "QR" },
  { name: "contactless", label: "แตะจ่าย" },
  { name: "smartphone", label: "มือถือ" },
  { name: "phone_iphone", label: "แอปมือถือ" },
  { name: "local_atm", label: "ตู้ ATM" },
  { name: "savings", label: "ออมทรัพย์" },
  { name: "paid", label: "จ่ายแล้ว" },
  { name: "point_of_sale", label: "เครื่องรูด" },
  { name: "storefront", label: "ร้านค้า" },
  { name: "shopping_bag", label: "ช้อปปิ้ง" },
  { name: "card_giftcard", label: "บัตรของขวัญ" },
  { name: "redeem", label: "คูปอง" },
  { name: "stars", label: "แต้ม" },
  { name: "monetization_on", label: "เงิน" },
  { name: "request_quote", label: "ใบเสร็จ" },
  { name: "receipt_long", label: "ใบแจ้งหนี้" },
  { name: "favorite", label: "ชื่นชอบ" },
  { name: "home", label: "บ้าน" },
  { name: "directions_car", label: "รถ" },
  { name: "school", label: "การศึกษา" },
] as const;

export type PaymentIconName = (typeof PAYMENT_ICONS)[number]["name"];

export const PAYMENT_ICON_NAMES: readonly string[] = PAYMENT_ICONS.map((i) => i.name);
