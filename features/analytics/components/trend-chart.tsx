"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { SegmentedTabs } from "@/components/ui/segmented-tabs";
import { useFinance } from "@/features/finance/finance-provider";
import { formatTHBShort } from "@/lib/format";
import { buildTrend, hasHistory, trendPeriodOptions, type TrendPeriod, type TrendPoint } from "../derive";

const W = 720;
const H = 230;
const PAD = { left: 48, right: 20, top: 20, bottom: 34 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

function readout(p: TrendPoint) {
  return `${p.label}: รับ ${formatTHBShort(p.income)} · จ่าย ${formatTHBShort(p.expense)} · คงเหลือ ${formatTHBShort(p.income - p.expense)}`;
}

function Chart({ data, onSelect }: Readonly<{ data: TrendPoint[]; onSelect: (index: number) => void }>) {
  const max = Math.max(...data.map((d) => Math.max(d.income, d.expense)), 10000);
  const step = PLOT_W / data.length;
  const barW = Math.min(20, step * 0.28);

  const net = data.map((d, i) => ({
    x: PAD.left + step * i + step / 2,
    y: PAD.top + PLOT_H - (Math.max(0, d.income - d.expense) / max) * PLOT_H,
  }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="กราฟแท่งเปรียบเทียบรายรับ รายจ่าย และเส้นแนวโน้มเงินออม" className="h-auto w-full">
      {[0, 1, 2, 3].map((i) => {
        const y = PAD.top + (PLOT_H * i) / 3;
        return (
          <g key={i}>
            <line x1={PAD.left} y1={y} x2={W - PAD.right} y2={y} stroke="var(--c-outline-variant)" strokeOpacity="0.6" strokeDasharray="4 4" />
            <text x={PAD.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--c-on-surface-variant)" fontFamily="var(--font-jetbrains), monospace">
              {Math.round((max * (1 - i / 3)) / 1000)}k
            </text>
          </g>
        );
      })}

      {data.map((d, i) => {
        const cx = net[i].x;
        const incH = (d.income / max) * PLOT_H;
        const expH = (d.expense / max) * PLOT_H;
        return (
          <g
            key={d.label}
            tabIndex={0}
            role="button"
            aria-label={readout(d)}
            className="cursor-pointer outline-none focus-visible:[&>rect:first-child]:stroke-primary"
            onMouseEnter={() => onSelect(i)}
            onFocus={() => onSelect(i)}
          >
            <rect x={cx - step / 2} y={PAD.top} width={step} height={PLOT_H + PAD.bottom} fill="transparent" />
            <rect x={cx - barW - 2} y={PAD.top + PLOT_H - incH} width={barW} height={incH} rx="4" fill="var(--c-success)" />
            <rect x={cx + 2} y={PAD.top + PLOT_H - expH} width={barW} height={expH} rx="4" fill="var(--c-primary-container)" />
            <text x={cx} y={H - 10} textAnchor="middle" fontSize="12" fill="var(--c-on-surface-variant)" fontFamily="var(--font-noto-thai), sans-serif">
              {d.label}
            </text>
          </g>
        );
      })}

      <polyline fill="none" stroke="var(--c-tertiary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={net.map((p) => `${p.x},${p.y}`).join(" ")} />
      {net.map((p, i) => (
        <circle key={data[i].label} cx={p.x} cy={p.y} r="4.5" fill="var(--c-surface-lowest)" stroke="var(--c-tertiary)" strokeWidth="2.5" pointerEvents="none" />
      ))}
    </svg>
  );
}

export function TrendChart() {
  const { state } = useFinance();
  const [period, setPeriod] = useState<TrendPeriod>("6m");
  // `selected` is an index into the current dataset; null means "latest period".
  const [selected, setSelected] = useState<{ period: TrendPeriod; index: number } | null>(null);

  if (!hasHistory(state.transactions)) {
    return (
      <Card as="article">
        <CardHeader
          title="แนวโน้มกระแสเงินสดและรายจ่าย"
          description="เปรียบเทียบรายรับ รายจ่าย และเงินออมสุทธิในแต่ละช่วงเวลา"
        />
        <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          กราฟแนวโน้มจะแสดงเมื่อมีรายการเก่ากว่า 1 เดือน
        </p>
      </Card>
    );
  }

  const data = buildTrend(state.transactions, period);
  const index = selected?.period === period ? selected.index : data.length - 1;

  return (
    <Card as="article">
      <CardHeader
        title="แนวโน้มกระแสเงินสดและรายจ่าย"
        description="เปรียบเทียบรายรับ รายจ่าย และเงินออมสุทธิในแต่ละช่วงเวลา"
        action={
          <SegmentedTabs ariaLabel="เลือกช่วงเวลา" options={trendPeriodOptions} value={period} onChange={setPeriod} />
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md border border-outline-variant/30 bg-surface-low px-gutter-md py-2.5">
        <div className="flex flex-wrap items-center gap-gutter-md font-label text-label-sm text-on-surface">
          <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-success" />รายรับ</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-primary-container" />รายจ่าย</span>
          <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-tertiary" />เงินออมสุทธิ</span>
        </div>
        <p aria-live="polite" className="font-mono text-mono-md tabular-nums text-on-surface">
          {readout(data[index])}
        </p>
      </div>

      <div className="w-full overflow-x-auto">
        <div className="min-w-150">
          <Chart data={data} onSelect={(i) => setSelected({ period, index: i })} />
        </div>
      </div>
    </Card>
  );
}
