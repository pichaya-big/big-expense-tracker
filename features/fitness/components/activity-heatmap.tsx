import { Card, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { formatThaiLongDate, shiftIsoDate, todayBangkokIso, toThaiMonthYear } from "@/lib/thai-date";
import { weekStartOf, type Workout } from "../model";

/** วันจันทร์ถึงอาทิตย์ */
const WEEK_LABELS = ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"];
const LEVEL_CLASS = ["bg-surface-container", "bg-success/25", "bg-success/50", "bg-success/75", "bg-success"];

/** ระดับความเข้มตามนาทีที่ออกกำลังกายในวันนั้น */
function levelOf(minutes: number): number {
  if (minutes <= 0) return 0;
  if (minutes < 20) return 1;
  if (minutes < 40) return 2;
  if (minutes < 60) return 3;
  return 4;
}

/** ปฏิทินความสม่ำเสมอของเดือนที่เลือก แบบ GitHub: เข้มขึ้นเมื่อออกกำลังกายนานขึ้น */
export function ActivityHeatmap({ workouts, month }: Readonly<{ workouts: Workout[]; month: string }>) {
  const today = todayBangkokIso();
  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const firstDay = `${month}-01`;
  const gridStart = weekStartOf(firstDay);
  // จำนวนสัปดาห์ที่ต้องใช้ให้ครอบคลุมทุกวันของเดือน
  const offset = Math.round((Date.parse(`${firstDay}T00:00:00Z`) - Date.parse(`${gridStart}T00:00:00Z`)) / 86_400_000);
  const weekCount = Math.ceil((offset + daysInMonth) / 7);

  const minutesByDate = new Map<string, number>();
  for (const w of workouts) {
    minutesByDate.set(w.date, (minutesByDate.get(w.date) ?? 0) + w.durationMin);
  }

  const days = Array.from({ length: weekCount * 7 }, (_, i) => {
    const date = shiftIsoDate(gridStart, i);
    return {
      date,
      inMonth: date.startsWith(month),
      future: date > today,
      minutes: minutesByDate.get(date) ?? 0,
    };
  });

  const activeDays = days.filter((d) => d.inMonth && !d.future && d.minutes > 0).length;
  const title = toThaiMonthYear(new Date(Date.UTC(year, monthNumber - 1, 1)));

  return (
    <Card as="article">
      <CardHeader title={title} description={`ออกกำลังกาย ${activeDays} วัน`} />

      <div role="img" aria-label={`ปฏิทินการออกกำลังกาย${title} ออกกำลังกาย ${activeDays} วัน`}>
        <div className="grid grid-cols-7 gap-1.5 pb-1 text-center font-label text-label-sm text-on-surface-variant">
          {WEEK_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((day) => {
            const dayNumber = Number(day.date.slice(8, 10));
            return (
              <span
                key={day.date}
                title={
                  day.inMonth && !day.future
                    ? `${formatThaiLongDate(day.date)}: ${day.minutes > 0 ? `${day.minutes} นาที` : "ไม่ได้ออกกำลังกาย"}`
                    : undefined
                }
                className={cn(
                  "flex aspect-square items-center justify-center rounded-lg font-mono text-[11px] tabular-nums",
                  !day.inMonth && "invisible",
                  day.inMonth && day.future && "bg-surface-low text-on-surface-variant/50",
                  day.inMonth &&
                    !day.future &&
                    (day.minutes > 0 ? "text-on-surface" : "text-on-surface-variant"),
                  day.inMonth && !day.future && LEVEL_CLASS[levelOf(day.minutes)],
                )}
              >
                {day.inMonth ? dayNumber : ""}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 font-label text-label-sm text-on-surface-variant">
        <span>น้อย</span>
        {LEVEL_CLASS.map((c) => (
          <span key={c} className={cn("size-3 rounded-[3px]", c)} />
        ))}
        <span>มาก</span>
      </div>
    </Card>
  );
}
