"use client";

import { useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatThaiLongDate } from "@/lib/thai-date";
import { groupByWeek, pickFocus, type TrainingSession } from "../plan";

interface SessionListProps {
  sessions: readonly TrainingSession[];
  today: string;
  /** false เมื่อยังไม่ได้ตั้งค่าฐานข้อมูล จะติ๊กหรือบันทึกไม่ได้ */
  persist: boolean;
  onToggle: (id: number, done: boolean) => void;
  onPhoto: (id: number, file: File | null) => void;
}

export function SessionList({ sessions, today, persist, onToggle, onPhoto }: Readonly<SessionListProps>) {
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
                locked={!persist}
                future={s.date > today}
                onToggle={onToggle}
                onPhoto={onPhoto}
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
  onPhoto: (id: number, file: File | null) => void;
}

function SessionRow({ session: s, isToday, isNext, locked, future, onToggle, onPhoto }: Readonly<SessionRowProps>) {
  const fileInput = useRef<HTMLInputElement>(null);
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
          aria-describedby={future ? `future-${s.id}` : undefined}
          title={future ? "ยังไม่ถึงวันซ้อม" : undefined}
          disabled={locked || future}
          onClick={() => onToggle(s.id, !s.done)}
          className="group -m-1.5 flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none disabled:cursor-not-allowed"
        >
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-full border transition-colors duration-100 group-focus-visible:ring-2 group-focus-visible:ring-primary group-disabled:opacity-40",
              s.done ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest",
            )}
          >
            {s.done && <Icon name="check" />}
          </span>
        </button>
        {future && (
          <span id={`future-${s.id}`} className="sr-only">
            ยังไม่ถึงวันซ้อม ติ๊กไม่ได้
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex min-w-0 items-center gap-gutter-xs font-label text-label-lg text-on-surface">
            {isRace && <Icon name="flag" filled className="shrink-0 text-primary" />}
            <span className={cn("min-w-0 break-words", s.done && "text-on-surface-variant line-through")}>{s.title}</span>
            {isToday && <Badge tone="accent">วันนี้</Badge>}
            {isNext && <Badge tone="neutral">ถัดไป</Badge>}
          </span>
          <span className="truncate font-body text-body-sm text-on-surface-variant">{formatThaiLongDate(s.date)}</span>
        </div>
      </div>
      <div className="flex items-center gap-gutter-xs sm:justify-end">
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          hidden
          aria-label={`แนบรูป ${s.title} ${formatThaiLongDate(s.date)}`}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) onPhoto(s.id, file);
          }}
        />
        {s.photo ? (
          <>
            <a
              href={`/api/fitness/photo/${s.id}?v=${s.photo}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`ดูรูปเต็ม ${s.title}`}
              className="size-11 shrink-0 overflow-hidden rounded-xl border border-outline-variant/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- รูปจาก route ที่ตรวจสิทธิ์ ใช้ next/image ไม่ได้ */}
              <img src={`/api/fitness/photo/${s.id}?v=${s.photo}`} alt="" className="size-full object-cover" />
            </a>
            <PhotoButton icon="photo_camera" label="เปลี่ยนรูป" disabled={locked} onClick={() => fileInput.current?.click()} />
            <PhotoButton icon="delete" label="ลบรูป" disabled={locked} onClick={() => onPhoto(s.id, null)} />
          </>
        ) : (
          <button
            type="button"
            disabled={locked || future}
            onClick={() => fileInput.current?.click()}
            className="inline-flex min-h-11 items-center gap-gutter-xs rounded-xl border border-outline-variant/40 bg-surface-low px-gutter-md font-label text-label-lg text-on-surface-variant transition-colors duration-100 hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="add_photo_alternate" />
            แนบรูป
          </button>
        )}
      </div>
    </li>
  );
}

function PhotoButton({ icon, label, disabled, onClick }: Readonly<{ icon: string; label: string; disabled: boolean; onClick: () => void }>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors duration-100 hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon name={icon} />
    </button>
  );
}
