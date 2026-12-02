/** ฿12,450.00 */
export function formatTHB(value: number, decimals = 2): string {
  return (
    "฿" +
    value.toLocaleString("th-TH", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

/** ฿12,450 — whole baht, used for compact readouts. */
export function formatTHBShort(value: number): string {
  return formatTHB(value, 0);
}

export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/** Short Thai date, e.g. "2 ธ.ค. 69". */
export function formatThaiDate(date: Date): string {
  return date.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}
