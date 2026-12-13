"use client";

import { useRef, useState } from "react";
import { todayBangkokIso } from "@/lib/thai-date";
import { setSessionDone } from "../actions";
import type { TrainingSession } from "../plan";
import { RaceCard } from "./race-card";
import { resizePhoto } from "./resize-photo";
import { SessionList } from "./session-list";

interface FitnessViewProps {
  initialSessions: TrainingSession[];
  /** false เมื่อยังไม่ได้ตั้งค่าฐานข้อมูล จะติ๊กหรือบันทึกไม่ได้ */
  persist: boolean;
}

export function FitnessView({ initialSessions, persist }: Readonly<FitnessViewProps>) {
  const [sessions, setSessions] = useState<TrainingSession[]>(initialSessions);
  const [error, setError] = useState("");
  // ต่อคิวการบันทึกให้ทำทีละรายการตามลำดับ ผลของรายการเก่าจะไม่มาทับรายการใหม่ และไม่ต้องล็อกช่องระหว่างบันทึก
  const queue = useRef<Promise<void>>(Promise.resolve());
  const today = todayBangkokIso();

  function run(task: () => Promise<TrainingSession[]>) {
    queue.current = queue.current.then(async () => {
      try {
        setSessions(await task());
        setError("");
      } catch (err) {
        console.error("Failed to update training session", err);
        setError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
      }
    });
  }

  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-md text-on-surface sm:text-headline-lg">แผนซ้อมวิ่ง</h1>
        <p className="font-body text-body-sm text-on-surface-variant sm:text-body-md">
          แผน 8 สัปดาห์ วิ่ง 4 วัน/สัปดาห์ วันวิ่งเร็วและเทมโปให้อุ่นเครื่องและเย็นลงอย่างละ 10 นาที
        </p>
      </header>

      {!persist && (
        <p role="status" className="rounded-2xl bg-warning/15 p-gutter-md font-body text-body-sm text-on-surface">
          ยังไม่ได้ตั้งค่าฐานข้อมูล จึงยังติ๊กหรือบันทึกไม่ได้
        </p>
      )}
      {error && (
        <p role="alert" className="font-body text-body-sm text-error">
          {error}
        </p>
      )}

      <RaceCard sessions={sessions} today={today} />
      <SessionList
        sessions={sessions}
        today={today}
        persist={persist}
        onToggle={(id, done) => run(() => setSessionDone(id, done))}
        onPhoto={(id, file) => run(() => (file ? uploadPhoto(id, file) : deletePhoto(id)))}
      />
    </>
  );
}

async function sendPhoto(id: number, init: RequestInit): Promise<TrainingSession[]> {
  const res = await fetch(`/api/fitness/photo/${id}`, init);
  if (!res.ok) throw new Error(`Photo request failed: ${res.status}`);
  return (await res.json()) as TrainingSession[];
}

async function uploadPhoto(id: number, file: File): Promise<TrainingSession[]> {
  const blob = await resizePhoto(file);
  return sendPhoto(id, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: blob });
}

function deletePhoto(id: number): Promise<TrainingSession[]> {
  return sendPhoto(id, { method: "DELETE" });
}
