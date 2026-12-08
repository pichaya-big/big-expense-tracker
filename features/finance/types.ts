export type TransactionType = "income" | "expense";

/** Accent colour family used for icons, bars and chips. */
export type Tone = "primary" | "success" | "tertiary" | "warning";

export interface Transaction {
  id: number;
  /** Display date in short Thai format, e.g. "1 ธ.ค. 69". */
  date: string;
  title: string;
  category: string;
  type: TransactionType;
  amount: number;
  method: string;
  note: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  tone: Tone;
  type: TransactionType;
}

export interface Budget {
  /** Name of the expense category this budget caps. */
  category: string;
  limit: number;
}

export interface Goal {
  id: number;
  title: string;
  saved: number;
  target: number;
  deadline: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
  icon: string;
  tone: Tone;
  enabled: boolean;
}

export interface Preferences {
  currency: "THB" | "USD";
  dateFormat: "TH" | "EN";
  budgetAlert: boolean;
  weeklySummary: boolean;
}

export interface Profile {
  /** Display name shown in the sidebar. Empty until the user sets one. */
  name: string;
  /** Resized image as a data URL, or null to show the initial letter. */
  avatar: string | null;
}

export interface FinanceState {
  profile: Profile;
  transactions: Transaction[];
  categories: Category[];
  budgets: Budget[];
  goals: Goal[];
  paymentMethods: PaymentMethod[];
  preferences: Preferences;
}
