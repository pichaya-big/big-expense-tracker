export interface TrendPoint {
  label: string;
  income: number;
  expense: number;
}

export type TrendPeriod = "6m" | "12m" | "4w";

export const monthlyTrend: TrendPoint[] = [
  { label: "ก.ค.", income: 52000, expense: 19400 },
  { label: "ส.ค.", income: 55000, expense: 21200 },
  { label: "ก.ย.", income: 52000, expense: 17800 },
  { label: "ต.ค.", income: 56500, expense: 20500 },
  { label: "พ.ย.", income: 58500, expense: 23100 },
  { label: "ธ.ค.", income: 58500, expense: 8580 },
];

export const trendDatasets: Record<TrendPeriod, TrendPoint[]> = {
  "6m": monthlyTrend,
  "12m": [
    { label: "ม.ค.", income: 50000, expense: 22100 },
    { label: "ก.พ.", income: 50000, expense: 18900 },
    { label: "มี.ค.", income: 52000, expense: 21400 },
    { label: "เม.ย.", income: 54000, expense: 25600 },
    { label: "พ.ค.", income: 52000, expense: 19800 },
    { label: "มิ.ย.", income: 52000, expense: 18500 },
    ...monthlyTrend,
  ],
  "4w": [
    { label: "สัปดาห์ 1", income: 52000, expense: 3200 },
    { label: "สัปดาห์ 2", income: 0, expense: 2150 },
    { label: "สัปดาห์ 3", income: 6500, expense: 1865 },
    { label: "สัปดาห์ 4", income: 0, expense: 1365 },
  ],
};

export const trendPeriodOptions: { value: TrendPeriod; label: string }[] = [
  { value: "6m", label: "6 เดือน" },
  { value: "12m", label: "12 เดือน" },
  { value: "4w", label: "รายสัปดาห์" },
];

/** Average spend per weekday, Monday first. */
export const weekdayPattern = [
  { label: "จ.", amount: 180 },
  { label: "อ.", amount: 220 },
  { label: "พ.", amount: 195 },
  { label: "พฤ.", amount: 240 },
  { label: "ศ.", amount: 450 },
  { label: "ส.", amount: 680 },
  { label: "อา.", amount: 310 },
];

/** Month-over-month change (%) per expense category, vs. November. */
export const categoryChange: Record<string, number> = {
  "ช้อปปิ้ง": 14,
  "บิลและที่พัก": -4,
  "เดินทาง": 0,
  "อาหารและเครื่องดื่ม": -22,
};

export const insights = [
  {
    tone: "success" as const,
    icon: "check_circle",
    text: "หมวดอาหารและเครื่องดื่มลดลง 22% เมื่อเทียบกับเดือนพฤศจิกายน ช่วยประหยัดเพิ่มได้ ฿480",
    highlight: "22%",
  },
  {
    tone: "accent" as const,
    icon: "insights",
    text: "รายจ่ายวันศุกร์–เสาร์คิดเป็น 49% ของยอดใช้จ่ายทั้งสัปดาห์ ส่วนใหญ่มาจากหมวดช้อปปิ้งและมื้อพิเศษ",
    highlight: "49%",
  },
];
