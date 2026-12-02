"use client";

import { Button } from "@/components/ui/button";
import { transactionsToCsv } from "@/features/finance/export-csv";
import { useFinance } from "@/features/finance/finance-provider";

/** Downloads the current ledger as a UTF-8 CSV (BOM so Excel reads Thai). */
export function ExportButton() {
  const { state } = useFinance();

  function download() {
    const blob = new Blob(["﻿", transactionsToCsv(state.transactions)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tungjai-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button variant="secondary" icon="download" onClick={download}>
      ส่งออกรายงาน
    </Button>
  );
}
