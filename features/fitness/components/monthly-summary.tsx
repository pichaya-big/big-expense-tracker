"use client";

import { useMemo, useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "@/components/ui/stat-card";
import { todayBangkokIso } from "@/lib/thai-date";
import { ACTIVITIES, activityOf, monthOf, totalsOf, type Workout } from "../model";
import { ActivityHeatmap } from "./activity-heatmap";
import { ActivityProgress } from "./activity-progress";

const MONTH_PATTERN = /^\d{4}-\d{2}$/;

/** สรุปรายเดือนแยกตามกิจกรรม */
export function MonthlySummary({ workouts }: Readonly<{ workouts: Workout[] }>) {
  const currentMonth = monthOf(todayBangkokIso());
  const [month, setMonth] = useState(currentMonth);

  const inMonth = useMemo(() => workouts.filter((w) => monthOf(w.date) === month), [workouts, month]);
  const total = totalsOf(inMonth);
  const rows = ACTIVITIES.map((a) => ({
    activity: a,
    totals: totalsOf(inMonth.filter((w) => w.activity === a.name)),
  })).filter((r) => r.totals.count > 0);

  return (
    <>
      <header className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-md text-on-surface sm:text-headline-lg">สรุปรายเดือน</h1>
          <p className="font-body text-body-sm text-on-surface-variant sm:text-body-md">
            ดูว่าแต่ละเดือนทำกิจกรรมไปกี่ครั้ง ใช้เวลาและระยะทางเท่าไร
          </p>
        </div>
        <label className="tactile-card-soft inline-flex items-center gap-gutter-xs self-start rounded-full border border-outline-variant/40 bg-surface-lowest px-gutter-md py-2 font-label text-label-lg text-on-surface sm:self-auto">
          <Icon name="calendar_month" className="text-primary" />
          <span className="sr-only">เลือกเดือน</span>
          <input
            type="month"
            value={month}
            max={currentMonth}
            onChange={(e) => {
              if (MONTH_PATTERN.test(e.target.value)) setMonth(e.target.value);
            }}
            className="bg-transparent font-mono text-mono-md focus-visible:outline-none"
          />
        </label>
      </header>

      <section aria-label="สรุปยอดของเดือนที่เลือก" className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
        <StatCard label="จำนวนครั้ง" icon="event_available" iconTone="success" value={`${total.count} ครั้ง`} />
        <StatCard label="เวลารวม" icon="timer" value={`${total.minutes} นาที`} />
        <StatCard label="ระยะทางรวม" icon="route" value={`${total.km} กม.`} />
      </section>

      <ActivityHeatmap workouts={workouts} month={month} />

      <ActivityProgress workouts={workouts} />

      <Card as="article">
        <CardHeader title="แยกตามกิจกรรม" />
        {rows.length === 0 ? (
          <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
            ยังไม่มีการบันทึกในเดือนนี้
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-outline-variant/30">
            {rows.map(({ activity, totals }) => (
              <li key={activity.name} className="flex items-center gap-gutter-md py-gutter-sm">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary">
                  <Icon name={activityOf(activity.name)?.icon ?? activity.icon} filled className="text-title-md" />
                </span>
                <span className="flex-1 font-label text-label-lg text-on-surface">{activity.label}</span>
                <span className="font-mono text-mono-md tabular-nums text-on-surface-variant">
                  {totals.count} ครั้ง · {totals.minutes} นาที
                  {totals.km > 0 && ` · ${totals.km} กม.`}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
