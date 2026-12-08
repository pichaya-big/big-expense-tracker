const MAX_SOURCE_BYTES = 10 * 1024 * 1024;

/**
 * ย่อรูปที่เลือกเป็นสี่เหลี่ยมจัตุรัส (ครอปกลางภาพ) แล้วแปลงเป็น data URL แบบ JPEG
 * ทำฝั่ง browser เพื่อให้ไฟล์ที่ส่งขึ้น server เล็ก (~20–40KB) เท่านั้น
 */
export async function resizeToAvatar(file: File, size = 256): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("กรุณาเลือกไฟล์รูปภาพ");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("ไฟล์ใหญ่เกิน 10MB");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("เปิดไฟล์รูปนี้ไม่ได้");
  }

  try {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("เบราว์เซอร์ไม่รองรับการย่อรูป");

    // ครอปกลางภาพให้เป็นจัตุรัส
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = (bitmap.width - side) / 2;
    const sy = (bitmap.height - side) / 2;
    ctx.fillStyle = "#ffffff"; // PNG โปร่งใสจะกลายเป็นพื้นขาวตอนเป็น JPEG
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);

    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    bitmap.close();
  }
}
