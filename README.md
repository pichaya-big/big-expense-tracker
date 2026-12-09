# Big Tracker

เว็บแอปบันทึกรายรับ-รายจ่ายส่วนบุคคล (UI ภาษาไทย) สำหรับผู้ใช้คนเดียว
ดูภาพรวมการเงิน ตั้งงบประมาณรายหมวด ติดตามเป้าหมายการออม และติดตั้งเป็นแอปบนมือถือได้ (PWA)

> เอกสารออกแบบฉบับเต็ม (Architecture, Data Model, API Contract, Key Flows, Risks): [docs/architecture.md](docs/architecture.md)

## ฟีเจอร์

- **สมุดบัญชี** (`/`): เพิ่ม/ลบรายการ ค้นหา ส่งออก CSV
- **วิเคราะห์** (`/analytics`): สัดส่วนรายจ่ายตามหมวด
- **งบและเป้าหมาย** (`/budget`): งบรายหมวด และเป้าหมายการออม
- **ตั้งค่า** (`/settings`): โปรไฟล์ (ชื่อ/รูป) หมวดหมู่ ช่องทางชำระเงิน การตั้งค่า
- ล็อกอินส่วนตัว (ไม่เปิดสมัคร) และติดตั้งเป็นแอปบนมือถือได้

> **ข้อจำกัดที่ทราบ:** กราฟแนวโน้มรายเดือนและตัวเลข "เทียบเดือนก่อน" ในหน้าวิเคราะห์ยังเป็นข้อมูลตัวอย่าง ไม่ได้คำนวณจากรายการจริง (ดู [ความเสี่ยง](docs/architecture.md#6-risks))

## เทคโนโลยี

| ส่วน | ใช้ |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components), React 19 |
| Styling | Tailwind CSS 4 |
| ฐานข้อมูล | Supabase Postgres + Prisma 7 |
| Auth | Supabase Auth (email + password, session ใน cookie) |
| Deploy | Docker, GitHub Actions, VPS + Nginx Proxy Manager |

## สถาปัตยกรรมโดยย่อ

```mermaid
flowchart LR
  U["เบราว์เซอร์ / PWA"] -->|HTTPS| NPM["Nginx Proxy Manager"]
  NPM --> APP["Next.js (Docker)"]
  APP --> SBA["Supabase Auth"]
  APP --> PG[("Supabase Postgres<br/>(RLS เปิด ไม่มี policy)")]
```

- ไม่มี REST API: หน้าบ้านเรียก **Server Actions** ซึ่งตรวจสิทธิ์และ input ทุกครั้งก่อนเขียนฐานข้อมูล
- state ทั้งหมดอยู่ใน `FinanceProvider` อัปเดต UI ทันที (optimistic) แล้วแทนที่ด้วยข้อมูลจริงจากเซิร์ฟเวอร์เมื่อบันทึกเสร็จ
- ผู้ใช้เดียว: ไม่มี `userId` ในตาราง ความปลอดภัยมาจากล็อกอินส่วนตัว + `ALLOWED_EMAIL` + RLS

## โครงโค้ด

```
app/                 เส้นทาง ((app) = หน้าที่ต้องล็อกอิน, login/ = หน้าเข้าสู่ระบบ)
proxy.ts             ด่านแรก: รีเฟรช session และเด้งคนไม่ล็อกอินไป /login
features/finance/    แกนข้อมูล: types, reducer, provider, server actions, queries
features/*/          UI ของแต่ละหน้า
components/          UI กลางและโครงหน้า (sidebar, navigation)
lib/                 auth, supabase, prisma, วันที่ไทย, ย่อรูป
prisma/              schema, migrations, seed, enable-rls.sql
docs/                เอกสารออกแบบระบบ
```

## โมเดลข้อมูล

`Category` · `PaymentMethod` · `Transaction` · `Budget` (1:1 กับหมวดรายจ่าย) · `Goal` · `Preferences` (แถวเดียว เก็บค่าตั้งและโปรไฟล์)
รายละเอียดและแผนภาพ ER ดู [docs/architecture.md](docs/architecture.md#3-data-model)

## เริ่มต้นใช้งาน (พัฒนาในเครื่อง)

ต้องมี Node.js 24 และโปรเจค Supabase

1. ติดตั้ง dependencies

   ```bash
   npm install
   ```

2. สร้าง `.env.local` จาก [.env.local.example](.env.local.example) แล้วกรอกค่า

   | ตัวแปร | ความหมาย |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | จาก Supabase → Project Settings → API |
   | `ALLOWED_EMAIL` | อีเมลเดียวที่ล็อกอินได้ |
   | `DATABASE_URL` | connection string แบบ pooler (พอร์ต 6543) ใช้ตอนรัน |
   | `DIRECT_URL` | session pooler/direct (พอร์ต 5432) ใช้ตอน migration |

3. สร้างตารางและข้อมูลเริ่มต้น

   ```bash
   npm run db:deploy   # รัน migration
   npm run db:seed     # หมวดหมู่ งบ ช่องทางชำระเงิน และค่าตั้งเริ่มต้น
   ```

4. ใน Supabase ทำสองอย่าง
   - Authentication → ปิด **Allow new users to sign up** แล้วสร้างผู้ใช้ของคุณเอง (Add user)
   - SQL Editor → รัน [prisma/enable-rls.sql](prisma/enable-rls.sql) (ต้องรันซ้ำเมื่อเพิ่มตารางใหม่)

5. รัน

   ```bash
   npm run dev
   ```

   เปิด http://localhost:3000 แล้วล็อกอิน

> ถ้าไม่ตั้ง `DATABASE_URL` และ Supabase แอปจะเข้าโหมดสาธิต (ข้อมูลตัวอย่างในหน่วยความจำ ไม่บันทึก) ใช้ลองดู UI เท่านั้น ห้ามใช้ในที่เปิดสู่สาธารณะ

### คำสั่ง

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | รัน dev server |
| `npm run build` / `npm start` | build และรัน production (`build` รัน `prisma generate` ให้ด้วย) |
| `npm run lint` | ESLint |
| `npm run db:migrate` | สร้าง migration ใหม่ตอนแก้ `schema.prisma` |
| `npm run db:deploy` | ใช้ migration ที่มีอยู่กับฐานข้อมูล (ไม่ถามคำถาม) |
| `npm run db:generate` | สร้าง Prisma client ใหม่ |
| `npm run db:seed` | ใส่ข้อมูลเริ่มต้น (รันซ้ำได้) |
| `npm run db:studio` | เปิด Prisma Studio |

หลังแก้ schema: `db:migrate` → `db:generate` → **รีสตาร์ท dev server** (Prisma client ถูกแคชตอน dev)

## Deploy

push tag ที่ขึ้นต้นด้วย `v` เช่น `v0.1.0` แล้ว GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) จะทำตามลำดับ: ตรวจโค้ด → build Docker image → ส่งไป VPS ผ่าน SSH แล้วรัน `docker compose up -d`

```bash
git tag v0.1.0 && git push origin v0.1.0
```

**ตั้งค่าครั้งเดียว**

- GitHub Actions secrets: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_PORT` (ถ้าไม่ใช่ 22), `VPS_DEPLOY_DIR`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- GitHub environment ชื่อ `production` (ตั้งผู้อนุมัติก่อน deploy ได้)
- บน VPS: Docker, network ภายนอก `nginx-proxy-net`, Nginx Proxy Manager ชี้โดเมนไป `big-tracker:3000` พร้อม SSL
- บน VPS ในโฟลเดอร์ deploy: ไฟล์ `server.env` (`chmod 600`) ที่มี `DATABASE_URL` และ `ALLOWED_EMAIL`

**ข้อควรจำ**

- `NEXT_PUBLIC_*` ถูกฝังตอน build ต้องอยู่ใน GitHub secrets ใส่ใน `server.env` ไม่ได้ผล
- Migration **ไม่ได้รันใน CI** ถ้า release นี้แก้ schema ให้รัน `npm run db:deploy` จากเครื่องก่อน push tag
- รันด้วย Docker ในเครื่อง: `docker compose --env-file .env.local up -d --build`

## ติดตั้งเป็นแอปบนมือถือ

เปิดเว็บผ่าน HTTPS บนมือถือ
- iPhone (Safari): แชร์ → "เพิ่มไปยังหน้าจอโฮม"
- Android (Chrome): เมนู ⋮ → "ติดตั้งแอป"

แอปต้องออนไลน์ตลอด ไม่รองรับการใช้งานแบบออฟไลน์
