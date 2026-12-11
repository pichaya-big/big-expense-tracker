import { Card, CardHeader } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { toThaiMonthShort, todayBangkokIso } from "@/lib/thai-date";
import { ACTIVITIES, lastMonths, monthOf, type ActivityOption, type Workout } from "../model";

const MONTHS = 12;
const W = 300;
const H = 88;
const PAD = 10;

interface Series {
  activity: ActivityOption;
  /** ค่าต่อเดือน (null = ไม่มีข้อมูลเดือนนั้น) */
  values: (number | null)[];
  unit: string;
  /** ถ้าเป็น true ค่าที่สูงขึ้นคือดีขึ้น (เช่น ความเร็ว) */
  higherIsBetter: boolean;
  decimals: number;
}

/** ค่าที่ใช้วัดพัฒนาการของแต่ละกิจกรรม: กิจกรรมที่มีระยะใช้ความเร็วเฉลี่ย (กม./ชม.) ที่เหลือใช้นาทีต่อเดือน */
function buildSeries(activity: ActivityOption, workouts: Workout[], months: string[]): Series {
  const values = months.map((key) => {
    const inMonth = workouts.filter((w) => w.activity === activity.name && monthOf(w.date) === key);
    if (inMonth.length === 0) return null;
    if (activity.hasDistance) {
      const measured = inMonth.filter((w) => w.distanceKm !== null && w.distanceKm > 0);
      const km = measured.reduce((sum, w) => sum + (w.distanceKm ?? 0), 0);
      const hours = measured.reduce((sum, w) => sum + w.durationMin, 0) / 60;
      return km > 0 && hours > 0 ? km / hours : null;
    }
    return inMonth.reduce((sum, w) => sum + w.durationMin, 0);
  });

  return activity.hasDistance
    ? { activity, values, unit: "กม./ชม.", higherIsBetter: true, decimals: 1 }
    : { activity, values, unit: "นาที/เดือน", higherIsBetter: true, decimals: 0 };
}

function Sparkline({ values, labels }: Readonly<{ values: (number | null)[]; labels: string[] }>) {
  const present = values.filter((v): v is number => v !== null);
  if (present.length === 0) return null;
  const min = Math.min(...present);
  const max = Math.max(...present);
  const range = max - min || Math.max(max, 1);
  const x = (i: number) => PAD + (i * (W - PAD * 2)) / (values.length - 1);
  const y = (v: number) => (max === min ? H / 2 : H - PAD - ((v - min) / range) * (H - PAD * 2));

  const points = values.map((v, i) => (v === null ? null : { x: x(i), y: y(v), v }));
  const line = points
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <div className="flex flex-col gap-1">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full overflow-visible" role="img" aria-label="กราฟแนวโน้มรายเดือน">
        <polyline points={line} fill="none" stroke="var(--c-success)" strokeWidth={2} strokeLinejoin="round" />
        {points.map((p, i) =>
          p ? (
            <circle key={i} cx={p.x} cy={p.y} r={3.5} fill="var(--c-success)">
              <title>{`${labels[i]}: ${p.v.toFixed(1)}`}</title>
            </circle>
          ) : null,
        )}
      </svg>
      <div className="flex justify-between font-label text-label-sm text-on-surface-variant">
        <span>{labels[0]}</span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  );
}

function trendText(series: Series): { text: string; tone: "up" | "down" | "flat" | "none" } {
  const present = series.values
    .map((v, i) => ({ v, i }))
    .filter((p): p is { v: number; i: number } => p.v !== null);
  if (present.length < 2) return { text: "ต้องมีอย่างน้อย 2 เดือนเพื่อเปรียบเทียบ", tone: "none" };

  const latest = present[present.length - 1].v;
  const previous = present[present.length - 2].v;
  const diff = latest - previous;
  const pct = previous === 0 ? 0 : (diff / previous) * 100;
  const d = series.decimals;
  if (Math.abs(pct) < 1) return { text: "ทรงตัวจากเดือนก่อน", tone: "flat" };
  const improved = series.higherIsBetter ? diff > 0 : diff < 0;
  const sign = diff > 0 ? "+" : "";
  return {
    text: `${sign}${diff.toFixed(d)} ${series.unit} (${sign}${pct.toFixed(0)}%) จากเดือนก่อน`,
    tone: improved ? "up" : "down",
  };
}

/** กราฟพัฒนาการของแต่ละกิจกรรมย้อนหลัง 12 เดือน (ไม่ขึ้นกับเดือนที่เลือกด้านบน) */
export function ActivityProgress({ workouts }: Readonly<{ workouts: Workout[] }>) {
  const months = lastMonths(monthOf(todayBangkokIso()), MONTHS);
  const labels = months.map((key) => {
    const [year, monthNumber] = key.split("-").map(Number);
    return toThaiMonthShort(new Date(Date.UTC(year, monthNumber - 1, 1)));
  });

  const series = ACTIVITIES.map((a) => buildSeries(a, workouts, months)).filter((s) =>
    s.values.some((v) => v !== null),
  );

  return (
    <Card as="article">
      <CardHeader
        title="พัฒนาการรายกิจกรรม"
        description="กิจกรรมที่มีระยะทาง วัดจากความเร็วเฉลี่ย ส่วนกิจกรรมอื่นวัดจากนาทีต่อเดือน"
      />

      {series.length === 0 ? (
        <p className="py-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          ยังไม่มีข้อมูลใน 12 เดือนที่ผ่านมา
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
          {series.map((s) => {
            const latest = [...s.values].reverse().find((v) => v !== null) ?? null;
            const trend = trendText(s);
            return (
              <section
                key={s.activity.name}
                aria-label={`พัฒนาการ${s.activity.label}`}
                className="flex flex-col gap-gutter-sm rounded-2xl border border-outline-variant/40 bg-surface-low p-gutter-md"
              >
                <div className="flex items-center gap-gutter-sm">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-lowest text-primary">
                    <Icon name={s.activity.icon} filled className="text-title-md" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="font-label text-label-lg text-on-surface">{s.activity.label}</span>
                    <span className="font-mono text-mono-md tabular-nums text-on-surface">
                      {latest === null ? "-" : latest.toFixed(s.decimals)}{" "}
                      <span className="font-body text-body-sm text-on-surface-variant">{s.unit}</span>
                    </span>
                  </div>
                </div>

                <Sparkline values={s.values} labels={labels} />

                <p
                  className={
                    trend.tone === "up"
                      ? "font-body text-body-sm text-success"
                      : trend.tone === "down"
                        ? "font-body text-body-sm text-error"
                        : "font-body text-body-sm text-on-surface-variant"
                  }
                >
                  {trend.tone === "up" && <Icon name="trending_up" className="mr-1 align-middle text-label-lg" />}
                  {trend.tone === "down" && <Icon name="trending_down" className="mr-1 align-middle text-label-lg" />}
                  {trend.text}
                </p>
              </section>
            );
          })}
        </div>
      )}
    </Card>
  );
}
