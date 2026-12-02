import type { Transaction } from "./types";

function escapeCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const header = ["วันที่", "รายการ", "ประเภท", "หมวดหมู่", "จำนวนเงิน", "ช่องทางชำระ", "หมายเหตุ"];
  const rows = transactions.map((t) => [
    t.date,
    t.title,
    t.type === "income" ? "รายรับ" : "รายจ่าย",
    t.category,
    t.amount.toFixed(2),
    t.method,
    t.note,
  ]);
  return [header, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
}
