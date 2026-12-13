import type { NextRequest } from "next/server";
import { getAllowedUser } from "@/lib/auth";
import { getDb, isDatabaseConfigured } from "@/features/finance/queries";
import { PHOTO_MAX_BYTES, isJpeg, isSafePhotoName } from "@/features/fitness/photo";
import { readPhoto, removePhoto, savePhoto } from "@/features/fitness/photo-storage";
import { loadPlan } from "@/features/fitness/queries";

// รูปแนบของรายการซ้อม: GET ดูรูป, PUT แนบ/เปลี่ยน (body เป็น image/jpeg ดิบ), DELETE ลบ
// เป็น endpoint ที่ใครก็ยิงมาได้ จึงตรวจสิทธิ์และ input ทุกครั้ง

type Context = { params: Promise<{ id: string }> };

async function authorize(context: Context): Promise<{ id: number } | Response> {
  if (!isDatabaseConfigured()) return new Response("Database is not configured", { status: 503 });
  if (!(await getAllowedUser())) return new Response("Unauthorized", { status: 401 });
  const { id: raw } = await context.params;
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) return new Response("Invalid id", { status: 400 });
  return { id };
}

export async function GET(_request: NextRequest, context: Context) {
  const auth = await authorize(context);
  if (auth instanceof Response) return auth;
  const prisma = await getDb();
  const row = await prisma.trainingSession.findUnique({ where: { id: auth.id }, select: { photoPath: true } });
  if (!row?.photoPath || !isSafePhotoName(row.photoPath)) return new Response("Not found", { status: 404 });
  const bytes = await readPhoto(row.photoPath);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      // รูปเป็นของเจ้าของคนเดียว ห้ามแคชร่วม ชื่อไฟล์เปลี่ยนทุกครั้งที่เปลี่ยนรูป จึงแคชในเครื่องได้นาน
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function PUT(request: NextRequest, context: Context) {
  const auth = await authorize(context);
  if (auth instanceof Response) return auth;

  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > PHOTO_MAX_BYTES) return new Response("Too large", { status: 413 });
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length === 0 || bytes.length > PHOTO_MAX_BYTES) return new Response("Invalid size", { status: 413 });
  if (!isJpeg(bytes)) return new Response("Only JPEG is accepted", { status: 415 });

  const prisma = await getDb();
  const row = await prisma.trainingSession.findUnique({ where: { id: auth.id }, select: { photoPath: true } });
  if (!row) return new Response("Not found", { status: 404 });

  const name = await savePhoto(auth.id, bytes);
  try {
    await prisma.trainingSession.update({ where: { id: auth.id }, data: { photoPath: name } });
  } catch (err) {
    await removePhoto(name);
    throw err;
  }
  if (row.photoPath && isSafePhotoName(row.photoPath)) await removePhoto(row.photoPath);
  return Response.json(await loadPlan());
}

export async function DELETE(_request: NextRequest, context: Context) {
  const auth = await authorize(context);
  if (auth instanceof Response) return auth;
  const prisma = await getDb();
  const row = await prisma.trainingSession.findUnique({ where: { id: auth.id }, select: { photoPath: true } });
  if (!row) return new Response("Not found", { status: 404 });
  await prisma.trainingSession.update({ where: { id: auth.id }, data: { photoPath: null } });
  if (row.photoPath && isSafePhotoName(row.photoPath)) await removePhoto(row.photoPath);
  return Response.json(await loadPlan());
}
