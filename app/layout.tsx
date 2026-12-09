import type { Metadata, Viewport } from "next";
import { Anuphan, JetBrains_Mono, Noto_Sans_Thai } from "next/font/google";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const anuphan = Anuphan({
  variable: "--font-anuphan",
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const notoThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ตั้งใจ — บันทึกรายรับ-รายจ่ายและวิเคราะห์",
    template: "%s · ตั้งใจ",
  },
  // iOS ใช้ชื่อนี้ใต้ไอคอนและเปิดแบบเต็มจอเมื่อเพิ่มลงหน้าจอโฮม
  appleWebApp: { capable: true, title: "Big Tracker", statusBarStyle: "default" },
  description: "บันทึกง่าย เห็นภาพชัด — สมุดบัญชีรายรับ-รายจ่าย งบประมาณ และเป้าหมายการออมส่วนบุคคล",
};

// สีแถบสถานะของมือถือ ตามธีมสว่าง/มืด (ค่าเดียวกับ --c-surface ใน globals.css)
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#131412" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${anuphan.variable} ${notoThai.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Icon font must block (not swap) or ligature names flash as text. */}
        {/* eslint-disable-next-line @next/next/google-font-display, @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL@20..48,100..700,0..1&display=block"
        />
      </head>
      <body className="min-h-dvh bg-surface font-body text-on-surface antialiased">
        {children}
      </body>
    </html>
  );
}
