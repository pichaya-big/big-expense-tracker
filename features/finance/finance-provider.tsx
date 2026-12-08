"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from "react";
import { applyFinanceAction, refreshFinanceState } from "./actions";
import { financeReducer, type FinanceAction } from "./finance-reducer";
import type { FinanceState } from "./types";

interface FinanceContextValue {
  state: FinanceState;
  dispatch: (action: FinanceAction) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

/**
 * Holds the whole ledger so every page (ledger, analytics, budget, settings)
 * reads the same numbers. Mounted once in the (app) layout.
 *
 * Every action updates the UI immediately (optimistic). When `persist` is true
 * it is also sent to the database through a Server Action, and the server's
 * copy replaces local state once the last pending write finishes.
 */
export function FinanceProvider({
  children,
  initialState,
  persist,
}: {
  children: ReactNode;
  initialState: FinanceState;
  persist: boolean;
}) {
  const [state, localDispatch] = useReducer(financeReducer, initialState);
  // Server Actions run one at a time, so only the last response is up to date.
  const pending = useRef(0);

  const dispatch = useCallback(
    (action: FinanceAction) => {
      localDispatch(action);
      if (!persist) return;

      pending.current += 1;
      startTransition(async () => {
        let next: FinanceState | null = null;
        try {
          next = await applyFinanceAction(action);
        } catch (error) {
          console.error("Failed to save change, reloading from database", error);
          next = await refreshFinanceState().catch(() => null);
        } finally {
          pending.current -= 1;
        }
        if (next && pending.current === 0) {
          const synced = next;
          startTransition(() => localDispatch({ type: "sync", state: synced }));
        }
      });
    },
    [persist],
  );

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  return <FinanceContext value={value}>{children}</FinanceContext>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside <FinanceProvider>");
  return ctx;
}
