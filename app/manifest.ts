import type { MetadataRoute } from "next";

/** ทำให้ติดตั้งเป็นแอปบนมือถือได้ (เพิ่มลงหน้าจอหลัก) — ไม่มี service worker จึงใช้ออฟไลน์ไม่ได้ */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Big Tracker — บันทึกรายรับ-รายจ่าย",
    short_name: "Big Tracker",
    description: "สมุดบัญชีรายรับ-รายจ่าย งบประมาณ และเป้าหมายการออมส่วนบุคคล",
    lang: "th",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fbf9f6",
    theme_color: "#fbf9f6",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
