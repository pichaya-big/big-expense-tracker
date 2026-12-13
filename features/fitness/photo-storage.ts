import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { isSafePhotoName, newPhotoName } from "./photo";

/** โฟลเดอร์เก็บรูป: production ผูก volume ไว้ที่ /app/uploads (ดู docker-compose.prod.yml) */
function uploadDir(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "uploads");
}

function fileOf(name: string): string {
  // ชื่อมาจากฐานข้อมูล ตรวจรูปแบบทุกครั้งก่อนต่อเป็น path กันออกนอกโฟลเดอร์
  if (!isSafePhotoName(name)) throw new Error("Invalid photo name");
  return path.join(/*turbopackIgnore: true*/ uploadDir(), name);
}

/** บันทึกรูปใหม่ คืนชื่อไฟล์ที่สร้าง */
export async function savePhoto(sessionId: number, bytes: Uint8Array): Promise<string> {
  const name = newPhotoName(sessionId, randomUUID());
  await mkdir(uploadDir(), { recursive: true });
  await writeFile(/*turbopackIgnore: true*/ fileOf(name), bytes);
  return name;
}

export async function readPhoto(name: string): Promise<Buffer | null> {
  try {
    return await readFile(/*turbopackIgnore: true*/ fileOf(name));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

/** ลบไฟล์ ถ้าไม่มีไฟล์อยู่แล้วถือว่าสำเร็จ */
export async function removePhoto(name: string): Promise<void> {
  try {
    await unlink(/*turbopackIgnore: true*/ fileOf(name));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
  }
}
