"use client";

import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import { initialFinanceState } from "./data";
import { financeReducer, type FinanceAction } from "./finance-reducer";
import type { FinanceState } from "./types";

interface FinanceContextValue {
  state: FinanceState;
  dispatch: (action: FinanceAction) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

/**
 * Holds the whole ledger in memory so every page (ledger, analytics,
 * budget, settings) reads the same numbers. Mounted once in the (app) layout.
 */
export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(financeReducer, initialFinanceState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <FinanceContext value={value}>{children}</FinanceContext>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside <FinanceProvider>");
  return ctx;
}
