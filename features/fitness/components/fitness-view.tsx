"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, NumberInput, TextInput } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatThaiLongDate, todayBangkokIso } from "@/lib/thai-date";
import { addWorkout, removeWorkout } from "../actions";
import {
  ACTIVITIES,
  MAX_DURATION_MIN,
  MAX_NOTE_LENGTH,
  activityOf,
  type Workout,
} from "../model";

const RECENT_LIMIT = 20;

interface FitnessViewProps {
  initialWorkouts: Workout[];
  /** false เมื่อยังไม่ได้ตั้งค่าฐานข้อมูล จะบันทึกไม่ได้ */
  persist: boolean;
}

export function FitnessView({ initialWorkouts, persist }: Readonly<FitnessViewProps>) {
  const [workouts, setWorkouts] = useState<Workout[]>(initialWorkouts);
  const [activity, setActivity] = useState(ACTIVITIES[0].name);
  const [date, setDate] = useState(todayBangkokIso());
  const [duration, setDuration] = useState("");
  const [distance, setDistance] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const today = todayBangkokIso();
  const selected = activityOf(activity) ?? ACTIVITIES[0];

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minutes = Number(duration);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > MAX_DURATION_MIN) {
      setError(`ระยะเวลาต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_DURATION_MIN} นาที`);
      return;
    }
    const km = selected.hasDistance && distance.trim() !== "" ? Number(distance) : null;
    if (km !== null && (!Number.isFinite(km) || km <= 0)) {
      setError("ระยะทางต้องมากกว่า 0");
      return;
    }
    setError("");
    startTransition(async () => {
      try {
        const next = await addWorkout({
          date,
          activity: selected.name,
          durationMin: minutes,
          distanceKm: km,
          note: note.trim(),
        });
        setWorkouts(next);
        setDuration("");
        setDistance("");
        setNote("");
      } catch (err) {
        console.error("Failed to save workout", err);
        setError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
      }
    });
  }

  function onRemove(id: number) {
    startTransition(async () => {
      try {
        setWorkouts(await removeWorkout(id));
      } catch (err) {
        console.error("Failed to remove workout", err);
        setError("ลบไม่สำเร็จ ลองอีกครั้ง");
      }
    });
  }

  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-md text-on-surface sm:text-headline-lg">ออกกำลังกาย</h1>
        <p className="font-body text-body-sm text-on-surface-variant sm:text-body-md">
          บันทึกสิ่งที่ทำวันนี้ เช่น วิ่ง 30 นาที 5 กิโลเมตร
        </p>
      </header>

      {!persist && (
        <p role="status" className="rounded-2xl bg-warning/15 p-gutter-md font-body text-body-sm text-on-surface">
          ยังไม่ได้ตั้งค่าฐานข้อมูล จึงยังบันทึกการออกกำลังกายไม่ได้
        </p>
      )}


      <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12">
        <form onSubmit={onSubmit} aria-label="บันทึกการออกกำลังกาย" className="lg:col-span-5">
          <Card>
          <CardHeader title="บันทึกวันนี้" />

          <fieldset disabled={!persist || pending} className="flex flex-col gap-gutter-md">
            <legend className="mb-gutter-xs font-label text-label-sm text-on-surface-variant">กิจกรรม</legend>
            <div role="radiogroup" aria-label="เลือกกิจกรรม" className="grid grid-cols-3 gap-gutter-xs sm:grid-cols-6 lg:grid-cols-3">
              {ACTIVITIES.map((a) => {
                const on = a.name === selected.name;
                return (
                  <button
                    key={a.name}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setActivity(a.name)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 font-label text-label-sm transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      on
                        ? "border-primary bg-surface-lowest text-primary shadow-sm"
                        : "border-outline-variant/40 bg-surface-low text-on-surface-variant hover:bg-surface-container",
                    )}
                  >
                    <Icon name={a.icon} filled={on} />
                    <span>{a.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <Field label="วันที่">
                <TextInput type="date" required max={today} value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
              <Field label="ระยะเวลา (นาที)">
                <NumberInput
                  required
                  min={1}
                  max={MAX_DURATION_MIN}
                  inputMode="numeric"
                  placeholder="เช่น 30"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </Field>
            </div>

            {selected.hasDistance && (
              <Field label="ระยะทาง (กม.) ไม่บังคับ">
                <NumberInput
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  placeholder="เช่น 5"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                />
              </Field>
            )}

            <Field label="หมายเหตุ ไม่บังคับ">
              <TextInput
                maxLength={MAX_NOTE_LENGTH}
                placeholder="เช่น สวนลุมพินี ช่วงเช้า"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>

            {error && (
              <span role="alert" className="font-body text-body-sm text-error">
                {error}
              </span>
            )}

            <Button type="submit" icon="add_circle" className="self-end" disabled={!persist || pending}>
              บันทึกกิจกรรม
            </Button>
          </fieldset>
          </Card>
        </form>

        <Card as="article" className="lg:col-span-7">
          <CardHeader
            title="รายการล่าสุด"
            description={workouts.length > 0 ? `แสดง ${Math.min(RECENT_LIMIT, workouts.length)} จาก ${workouts.length} รายการ` : undefined}
          />
          {workouts.length === 0 ? (
            <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
              ยังไม่มีการบันทึก เริ่มจากวันนี้ได้เลย
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-outline-variant/30">
              {workouts.slice(0, RECENT_LIMIT).map((w) => {
                const a = activityOf(w.activity);
                return (
                  <li key={w.id} className="flex items-center gap-gutter-md py-gutter-sm">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary">
                      <Icon name={a?.icon ?? "fitness_center"} filled className="text-title-md" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-label text-label-lg text-on-surface">
                        {a?.label ?? w.activity} · {w.durationMin} นาที
                        {w.distanceKm !== null && ` · ${w.distanceKm} กม.`}
                      </span>
                      <span className="truncate font-body text-body-sm text-on-surface-variant">
                        {formatThaiLongDate(w.date)}
                        {w.note && ` · ${w.note}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={!persist || pending}
                      aria-label={`ลบรายการ ${a?.label ?? w.activity} ${formatThaiLongDate(w.date)}`}
                      onClick={() => onRemove(w.id)}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors duration-100 hover:bg-error-container hover:text-on-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40"
                    >
                      <Icon name="delete" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
