import { initialFinanceState } from "./data";
import type {
  Category,
  FinanceState,
  Goal,
  PaymentMethod,
  Preferences,
  Profile,
  Transaction,
} from "./types";

export type FinanceAction =
  | { type: "transaction/add"; transaction: Transaction }
  | { type: "transaction/update"; transaction: Transaction }
  | { type: "transaction/remove"; id: number }
  | { type: "budget/setLimit"; category: string; limit: number }
  | { type: "goal/add"; goal: Goal }
  | { type: "goal/deposit"; id: number; amount: number }
  | { type: "category/add"; category: Category }
  | { type: "category/remove"; id: number }
  | { type: "paymentMethod/toggle"; id: number }
  | { type: "paymentMethod/add"; method: PaymentMethod }
  | { type: "paymentMethod/remove"; id: number }
  | { type: "preferences/update"; patch: Partial<Preferences> }
  | { type: "profile/update"; patch: Partial<Profile> }
  | { type: "reset" }
  /** Replace everything with the server's copy after a write (also fixes up ids). */
  | { type: "sync"; state: FinanceState };

export function financeReducer(state: FinanceState, action: FinanceAction): FinanceState {
  switch (action.type) {
    case "sync":
      return action.state;

    case "transaction/add":
      return { ...state, transactions: [action.transaction, ...state.transactions] };

    case "transaction/update":
      return {
        ...state,
        transactions: state.transactions.map((t) => (t.id === action.transaction.id ? action.transaction : t)),
      };

    case "transaction/remove":
      return { ...state, transactions: state.transactions.filter((t) => t.id !== action.id) };

    case "budget/setLimit":
      return {
        ...state,
        budgets: state.budgets.map((b) =>
          b.category === action.category ? { ...b, limit: action.limit } : b,
        ),
      };

    case "goal/add":
      return { ...state, goals: [...state.goals, action.goal] };

    case "goal/deposit":
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id === action.id ? { ...g, saved: Math.min(g.target, g.saved + action.amount) } : g,
        ),
      };

    case "category/add": {
      const { category } = action;
      const exists = state.categories.some(
        (c) => c.type === category.type && c.name === category.name,
      );
      if (exists) return state;
      // New expense categories get a budget row so they show up on the budget page.
      const budgets =
        category.type === "expense"
          ? [...state.budgets, { category: category.name, limit: 2000 }]
          : state.budgets;
      return { ...state, categories: [...state.categories, category], budgets };
    }

    case "category/remove": {
      const target = state.categories.find((c) => c.id === action.id);
      if (!target) return state;
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.id),
        budgets:
          target.type === "expense"
            ? state.budgets.filter((b) => b.category !== target.name)
            : state.budgets,
      };
    }

    case "paymentMethod/toggle":
      return {
        ...state,
        paymentMethods: state.paymentMethods.map((m) =>
          m.id === action.id ? { ...m, enabled: !m.enabled } : m,
        ),
      };

    case "paymentMethod/add": {
      const { method } = action;
      if (state.paymentMethods.some((m) => m.name === method.name)) return state;
      return { ...state, paymentMethods: [...state.paymentMethods, method] };
    }

    case "paymentMethod/remove": {
      const target = state.paymentMethods.find((m) => m.id === action.id);
      // ช่องทางที่มีรายการใช้อยู่ลบไม่ได้ (เหมือนฝั่งเซิร์ฟเวอร์)
      if (!target || state.transactions.some((t) => t.method === target.name)) return state;
      return { ...state, paymentMethods: state.paymentMethods.filter((m) => m.id !== action.id) };
    }

    case "preferences/update":
      return { ...state, preferences: { ...state.preferences, ...action.patch } };

    case "profile/update":
      return { ...state, profile: { ...state.profile, ...action.patch } };

    case "reset":
      // โปรไฟล์ (ชื่อ/รูป) ไม่ถูกล้างไปกับข้อมูลบัญชี
      return { ...initialFinanceState, profile: state.profile, transactions: [], goals: [] };
  }
}
