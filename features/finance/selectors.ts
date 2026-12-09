import { parseThaiDate } from "@/lib/thai-date";
import type { Budget, Category, Goal, Transaction } from "./types";

export interface Summary {
  income: number;
  expense: number;
  balance: number;
  incomeCount: number;
  expenseCount: number;
  /** Share of income that was kept, 0–100. */
  savingsRate: number;
  /** Share of income that was spent, 0–100 (capped). */
  spendRatio: number;
}

export function summarize(transactions: Transaction[]): Summary {
  let income = 0;
  let expense = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  for (const t of transactions) {
    if (t.type === "income") {
      income += t.amount;
      incomeCount += 1;
    } else {
      expense += t.amount;
      expenseCount += 1;
    }
  }
  const balance = income - expense;
  return {
    income,
    expense,
    balance,
    incomeCount,
    expenseCount,
    savingsRate: income > 0 ? Math.max(0, (balance / income) * 100) : 0,
    spendRatio: income > 0 ? Math.min(100, (expense / income) * 100) : 0,
  };
}

export interface CategoryTotal {
  category: Category | undefined;
  name: string;
  amount: number;
  /** Share of total expenses, 0–100. */
  share: number;
}

/** Expense totals per category, largest first. */
export function expenseByCategory(
  transactions: Transaction[],
  categories: Category[],
): CategoryTotal[] {
  const totals = new Map<string, number>();
  let sum = 0;
  for (const t of transactions) {
    if (t.type !== "expense") continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
    sum += t.amount;
  }
  return [...totals.entries()]
    .map(([name, amount]) => ({
      name,
      amount,
      category: categories.find((c) => c.name === name && c.type === "expense"),
      share: sum > 0 ? (amount / sum) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/** Number of transactions per category name. */
export function countByCategory(transactions: Transaction[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const t of transactions) {
    counts.set(t.category, (counts.get(t.category) ?? 0) + 1);
  }
  return counts;
}

export interface BudgetRow {
  budget: Budget;
  category: Category | undefined;
  spent: number;
  /** Used share of the limit, 0–100 (capped for bar width). */
  percent: number;
  remaining: number;
  nearLimit: boolean;
}

export function budgetRows(
  budgets: Budget[],
  transactions: Transaction[],
  categories: Category[],
): BudgetRow[] {
  return budgets.map((budget) => {
    const spent = transactions
      .filter((t) => t.type === "expense" && t.category === budget.category)
      .reduce((sum, t) => sum + t.amount, 0);
    const raw = budget.limit > 0 ? (spent / budget.limit) * 100 : 100;
    return {
      budget,
      category: categories.find((c) => c.name === budget.category && c.type === "expense"),
      spent,
      percent: Math.min(100, Math.round(raw)),
      remaining: budget.limit - spent,
      nearLimit: raw >= 80,
    };
  });
}

export function goalProgress(goal: Goal): number {
  return goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
}

/** รายการของเดือนที่กำหนด ("YYYY-MM") */
export function transactionsInMonth(transactions: Transaction[], month: string): Transaction[] {
  const [year, monthNumber] = month.split("-").map(Number);
  return transactions.filter((t) => {
    const at = parseThaiDate(t.date);
    return at.getUTCFullYear() === year && at.getUTCMonth() === monthNumber - 1;
  });
}

/** รายการของเดือนปัจจุบันตามเวลาไทย (ใช้กับตัวเลขที่ป้ายเขียนว่า "เดือนนี้" และงบรายเดือน) */
export function currentMonthTransactions(transactions: Transaction[], now: Date = new Date()): Transaction[] {
  const bangkok = new Date(now.getTime() + 7 * 3_600_000);
  const month = `${bangkok.getUTCFullYear()}-${String(bangkok.getUTCMonth() + 1).padStart(2, "0")}`;
  return transactionsInMonth(transactions, month);
}
