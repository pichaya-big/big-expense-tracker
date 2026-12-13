"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatThaiLongDate } from "@/lib/thai-date";
import { MAX_NOTE_LENGTH, groupByWeek, pickFocus, type TrainingSession } from "../plan";

interface SessionListProps {
  sessions: readonly TrainingSession[];
  today: string;
  /** false เมื่อยังไม่ได้ตั้งค่าฐานข้อมูล จะติ๊กหรือบันทึกไม่ได้ */
  persist: boolean;
  pending: boolean;
  onToggle: (id: number, done: boolean) => void;
  onNote: (id: number, note: string) => void;
}

export function SessionList({ sessions, today, persist, pending, onToggle, onNote }: Readonly<SessionListProps>) {
  const focus = pickFocus(sessions, today);
  return (
    <div className="flex flex-col gap-gutter-lg">
      {groupByWeek(sessions).map((group) => (
        <Card key={group.week}>
          <CardHeader title={group.week === 0 ? "เริ่มต้น" : `สัปดาห์ที่ ${group.week}`} />
          <ul className="flex flex-col divide-y divide-outline-variant/30">
            {group.sessions.map((s) => (
              <SessionRow
                key={s.id}
                session={s}
                isToday={focus.today?.id === s.id}
                isNext={focus.next?.id === s.id}
                locked={!persist || pending}
                future={s.date > today}
                onToggle={onToggle}
                onNote={onNote}
              />
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}

interface SessionRowProps {
  session: TrainingSession;
  isToday: boolean;
  isNext: boolean;
  locked: boolean;
  future: boolean;
  onToggle: (id: number, done: boolean) => void;
  onNote: (id: number, note: string) => void;
}

function SessionRow({ session: s, isToday, isNext, locked, future, onToggle, onNote }: Readonly<SessionRowProps>) {
  const [note, setNote] = useState(s.note);
  const isRace = s.kind === "race";

  return (
    <li
      className={cn(
        "flex flex-col gap-gutter-xs py-gutter-sm sm:flex-row sm:items-center sm:gap-gutter-md",
        isToday && "rounded-2xl bg-surface-low px-gutter-sm ring-2 ring-primary",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-gutter-md">
        <button
          type="button"
          role="checkbox"
          aria-checked={s.done}
          aria-label={`${s.title} ${formatThaiLongDate(s.date)}`}
          disabled={locked || future}
          onClick={() => onToggle(s.id, !s.done)}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40",
            s.done ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest",
          )}
        >
          {s.done && <Icon name="check" />}
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span
            className={cn(
              "flex items-center gap-gutter-xs truncate font-label text-label-lg text-on-surface",
              s.done && "text-on-surface-variant line-through",
            )}
          >
            {isRace && <Icon name="flag" filled className="text-primary" />}
            {s.title}
            {isToday && <Badge tone="accent">วันนี้</Badge>}
            {isNext && <Badge tone="neutral">ถัดไป</Badge>}
          </span>
          <span className="truncate font-body text-body-sm text-on-surface-variant">{formatThaiLongDate(s.date)}</span>
        </div>
      </div>
      <input
        type="text"
        aria-label={`หมายเหตุ ${s.title} ${formatThaiLongDate(s.date)}`}
        placeholder="บันทึก"
        maxLength={MAX_NOTE_LENGTH}
        disabled={locked}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onBlur={() => {
          if (note.trim() !== s.note) onNote(s.id, note);
        }}
        className="w-full rounded-xl border border-outline-variant/40 bg-surface-low px-gutter-sm py-1.5 font-body text-body-sm text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40 sm:w-56"
      />
    </li>
  );
}
