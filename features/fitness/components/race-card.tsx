import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatThaiLongDate } from "@/lib/thai-date";
import { RACE, daysUntil, progressOf, type TrainingSession } from "../plan";

interface RaceCardProps {
  sessions: readonly TrainingSession[];
  /** วันนี้ "YYYY-MM-DD" */
  today: string;
}

function countdownText(days: number): string {
  if (days > 0) return `เหลืออีก ${days} วัน`;
  if (days === 0) return "วันนี้วันแข่ง!";
  return "จบการแข่งขันแล้ว";
}

export function RaceCard({ sessions, today }: Readonly<RaceCardProps>) {
  const { done, total } = progressOf(sessions);
  const days = daysUntil(RACE.date, today);
  const percent = total === 0 ? 0 : (done / total) * 100;

  return (
    <Card as="article">
      <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-gutter-md">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary">
            <Icon name="flag" filled className="text-title-md" />
          </span>
          <div className="flex min-w-0 flex-col">
            <h2 className="font-headline text-title-md text-on-surface">{RACE.name}</h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {RACE.distanceKm} กม. · {formatThaiLongDate(RACE.date)} · {RACE.target}
            </p>
          </div>
        </div>
        <p className="font-headline text-headline-md text-primary sm:text-right">{countdownText(days)}</p>
      </div>
      <div className="mt-gutter-md flex flex-col gap-gutter-xs">
        <p className="font-label text-label-lg text-on-surface">
          ซ้อมแล้ว {done} จาก {total} ครั้ง
        </p>
        <ProgressBar value={percent} label={`ซ้อมแล้ว ${done} จาก ${total} ครั้ง`} />
      </div>
    </Card>
  );
}
