/** กติกาของรูปแนบ (ไม่ใช้ fs จึงนำไปใช้ทั้งหน้าบ้านและเซิร์ฟเวอร์ได้) */

export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;
/** ด้านยาวสุดของรูปหลังย่อที่หน้าเว็บ */
export const PHOTO_MAX_EDGE = 1280;

const PHOTO_NAME = /^\d+-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/;

/** ตรวจ signature ของ JPEG (FF D8 FF) ไม่เชื่อ Content-Type ที่ client ส่งมา */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/** ชื่อไฟล์ที่เซิร์ฟเวอร์สร้างเอง เช่น "12-<uuid>.jpg" */
export function newPhotoName(sessionId: number, uuid: string): string {
  return `${sessionId}-${uuid}.jpg`;
}

/** ชื่อที่อ่านจากฐานข้อมูลต้องตรงรูปแบบนี้เท่านั้น ก่อนเอาไปต่อเป็น path บนดิสก์ */
export function isSafePhotoName(name: string): boolean {
  return PHOTO_NAME.test(name);
}
