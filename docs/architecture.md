# Big Tracker — เอกสารออกแบบระบบ

เอกสารนี้อธิบายระบบตามที่เป็นอยู่ในโค้ด ณ ปัจจุบัน (เวอร์ชัน tag `v0.0.4`) ไม่ใช่แผนในอนาคต
ส่วนไหนที่ยังเป็นข้อมูลตัวอย่างหรือยังไม่สมบูรณ์ ระบุไว้ตรงๆ ในหัวข้อ [6. Risks](#6-risks)

สารบัญ: [1. Overview](#1-overview) · [2. Architecture](#2-architecture) · [3. Data Model](#3-data-model) · [4. API Contract](#4-api-contract) · [5. Key Flows](#5-key-flows) · [6. Risks](#6-risks)

---

## 1. Overview

### เป้าหมาย
เว็บแอปบันทึกรายรับ-รายจ่ายส่วนบุคคล (UI ภาษาไทย) สำหรับ**ผู้ใช้คนเดียว** ดูภาพรวมการเงิน ตั้งงบประมาณรายหมวด และติดตามเป้าหมายการออม ใช้ได้ทั้งบนเดสก์ท็อปและติดตั้งเป็นแอปบนมือถือ (PWA)

### หน้าจอ

| เส้นทาง | หน้าที่ | ต้องล็อกอิน |
|---|---|---|
| `/login` | เข้าสู่ระบบด้วยอีเมล+รหัสผ่าน | ไม่ |
| `/` | สมุดบัญชี: เพิ่ม/ลบรายการ ค้นหา ส่งออก CSV | ใช่ |
| `/analytics` | วิเคราะห์รายเดือน สัดส่วนรายจ่ายตามหมวด | ใช่ |
| `/budget` | งบประมาณรายหมวด และเป้าหมายการออม | ใช่ |
| `/settings` | โปรไฟล์ (ชื่อ/รูป), หมวดหมู่, ช่องทางชำระเงิน, การตั้งค่า, ล้างข้อมูล | ใช่ |
| `/onboarding` | หน้าแนะนำการใช้งาน (UI อย่างเดียว ยังไม่เชื่อมข้อมูล) | ใช่ |
| `/manifest.webmanifest`, `/icon.png`, `/apple-icon.png`, `/icons/*` | ไฟล์สำหรับติดตั้งแอป | ไม่ |

### ขอบเขต
- **อยู่ในขอบเขต:** ผู้ใช้คนเดียว, ข้อมูลเก็บถาวรใน Postgres, ล็อกอินส่วนตัว (ไม่เปิดสมัคร), ติดตั้งเป็นแอปได้
- **นอกขอบเขต:** หลายผู้ใช้/หลายบัญชี, ใช้แบบออฟไลน์, push notification, แนบสลิป/ไฟล์, รองรับหลายสกุลเงินจริง (ตัวเลือก `currency` เก็บไว้แต่ยังเป็นแค่ค่าตั้ง)

### เทคโนโลยี

| ส่วน | เลือกใช้ |
|---|---|
| Framework | Next.js 16 (App Router, `cacheComponents: true`, `proxy.ts`), React 19 |
| Styling | Tailwind CSS 4 |
| ฐานข้อมูล | Supabase Postgres, เข้าถึงผ่าน Prisma 7 (`@prisma/adapter-pg`) |
| Auth | Supabase Auth (email+password) ผ่าน `@supabase/ssr` เก็บ session ใน cookie |
| Deploy | Docker image (build ใน GitHub Actions) → VPS ผ่าน SSH → Nginx Proxy Manager |

### สถานะข้อมูล
ข้อมูลหลัก (รายการ หมวดหมู่ งบ เป้าหมาย ช่องทางชำระเงิน ค่าตั้ง โปรไฟล์) อ่าน/เขียนฐานข้อมูลจริง
**ข้อยกเว้น:** กราฟแนวโน้มรายเดือนและตัวเลขเปรียบเทียบเดือนก่อน (`features/analytics/data.ts`) ยังเป็นข้อมูลตัวอย่างที่ฝังในโค้ด ดูหัวข้อ Risks

---

## 2. Architecture

### ภาพรวมระบบ

```mermaid
flowchart LR
  U["ผู้ใช้<br/>เบราว์เซอร์ / PWA"] -->|HTTPS| NPM["Nginx Proxy Manager<br/>(SSL, Let's Encrypt)"]
  subgraph VPS["VPS (Docker, network: nginx-proxy-net)"]
    NPM -->|"http big-tracker:3000"| APP["Container big-tracker<br/>Next.js (next start)"]
  end
  APP -->|"Auth API (getUser, signIn)"| SBA["Supabase Auth"]
  APP -->|"Prisma + pg (pooler :6543)"| PG[("Supabase Postgres<br/>RLS เปิด ไม่มี policy")]
  U -.->|"publishable key<br/>REST ถูกปิดด้วย RLS"| REST["Supabase REST API"]
  REST -.-> PG
```

- ผู้ใช้เข้าถึงข้อมูลได้**ทางเดียว** คือผ่าน Server Action ของ Next ที่ตรวจสิทธิ์ก่อน
- publishable key ของ Supabase เปิดเผยในฝั่ง browser โดยธรรมชาติ จึงเปิด RLS โดยไม่ตั้ง policy เพื่อให้ REST เข้าตารางไม่ได้ ส่วน Prisma เชื่อมในฐานะ owner ซึ่งข้าม RLS

### โครงโค้ด

```
app/
  layout.tsx            root layout: ฟอนต์, theme, viewport, metadata
  manifest.ts, icon.png, apple-icon.png    ข้อมูลสำหรับ PWA
  login/                หน้า + Server Action (signIn, signOut)
  (app)/                กลุ่มหน้าที่ต้องล็อกอิน (layout ตรวจ session + โหลดข้อมูล)
proxy.ts                ด่านแรก: รีเฟรช session และเด้งคนไม่ล็อกอินไป /login
features/finance/       แกนข้อมูล: types, reducer, provider, actions (server), queries, selectors
features/{ledger,analytics,budget,settings,onboarding}/   UI ของแต่ละหน้า
lib/                    auth, supabase client, prisma client, thai-date, image (ย่อรูปโปรไฟล์)
prisma/                 schema, migrations, seed, enable-rls.sql
```

### การเรนเดอร์ (Cache Components)
- Layout ของกลุ่ม `(app)` ห่อ `FinanceData` ไว้ใน `<Suspense>` โครงหน้า (skeleton) ถูก prerender ตอน build
- `FinanceData` เป็น async server component เรียก `connection()` ก่อน แล้วตรวจ session + อ่านฐานข้อมูลตอน **request จริง** จากนั้นส่ง state เริ่มต้นให้ `FinanceProvider` (client)
- ต้องเรียก `connection()` เพราะ supabase-js ใช้ `Date.now()` ซึ่งห้ามเกิดตอน prerender

### การจัดการ state (ฝั่ง client)
- `FinanceProvider` ถือ state ทั้งก้อน (`FinanceState`) ด้วย `useReducer` ทุกหน้าอ่านจากที่เดียวกัน
- `dispatch(action)` อัปเดต UI ทันที (optimistic) แล้วส่ง action เดียวกันไป Server Action เมื่อ `persist = true`
- เมื่อ action ล่าสุดเสร็จ จะแทนที่ state ด้วยสำเนาจากเซิร์ฟเวอร์ (`sync`) ซึ่งแก้ id จริงและความต่างจาก reducer
- **โหมดสาธิต:** ถ้าไม่มี `DATABASE_URL` แอปใช้ข้อมูลในหน่วยความจำ (`persist = false`) ไม่เขียนฐานข้อมูล

### การตั้งค่า (environment)

| ตัวแปร | ใช้ตอน | อยู่ที่ไหน |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **build** (ฝังใน bundle เปลี่ยนไม่ได้หลัง build) | GitHub Actions secrets → `--build-arg` |
| `DATABASE_URL` (pooler :6543) | รัน | `server.env` บน VPS |
| `ALLOWED_EMAIL` | รัน | `server.env` บน VPS |
| `DIRECT_URL` (:5432) | migration เท่านั้น | `.env.local` ในเครื่องผู้พัฒนา |
| `VPS_*` | deploy | GitHub Actions secrets |

### Build และ Deploy

```mermaid
flowchart LR
  T["push tag v*"] --> C["job check<br/>lint, build, tsc"]
  C --> B["job build<br/>docker build + save tar"]
  B --> D["job deploy (environment: production)<br/>scp tar + compose → ssh"]
  D --> R["บน VPS: docker load<br/>docker compose up -d"]
```

- Image ไม่ผ่าน registry: `docker save` → artifact → SCP → `docker load`
- `docker-compose.prod.yml` เข้า network ภายนอก `nginx-proxy-net` ไม่เปิดพอร์ตออกโฮสต์
- **Migration ไม่ได้รันใน CI** ต้องรัน `npm run db:deploy` จากเครื่องผู้พัฒนาก่อน release ที่แก้ schema

---

## 3. Data Model

### ER diagram

```mermaid
erDiagram
  Category ||--o{ Transaction : "จัดหมวด"
  PaymentMethod ||--o{ Transaction : "จ่ายด้วย"
  Category ||--o| Budget : "งบ (เฉพาะรายจ่าย)"

  Category {
    int id PK
    string name UK
    string icon
    Tone tone
    TransactionType type
  }
  PaymentMethod {
    int id PK
    string name UK
    string icon
    Tone tone
    boolean enabled
  }
  Transaction {
    int id PK
    date occurredAt "index"
    string title
    TransactionType type
    decimal amount "12,2"
    string note
    int categoryId FK
    int paymentMethodId FK
    timestamp createdAt
  }
  Budget {
    int id PK
    int categoryId FK,UK
    decimal limit "12,2"
  }
  Goal {
    int id PK
    string title
    decimal saved "12,2"
    decimal target "12,2"
    date deadline
  }
  Preferences {
    int id PK "แถวเดียว = 1"
    Currency currency
    DateFormat dateFormat
    boolean budgetAlert
    boolean weeklySummary
    string displayName
    string avatar "data URL, nullable"
  }
```

Enum: `TransactionType` (income, expense) · `Tone` (primary, success, tertiary, warning) · `Currency` (THB, USD) · `DateFormat` (TH, EN)

### กฎและข้อตกลงของข้อมูล
- **ผู้ใช้เดียว:** ไม่มีคอลัมน์ `userId` ทุกตารางเป็นของเจ้าของระบบคนเดียว `Preferences` มีแถวเดียว (`id = 1`) เก็บทั้งค่าตั้งและโปรไฟล์
- **เงิน:** `Decimal(12,2)` ในฐานข้อมูล แต่แปลงเป็น `number` ตอนส่งให้หน้าบ้าน (`toNumber()`) และฝั่งเซิร์ฟเวอร์จำกัดค่า `0 < amount < 1e10`
- **วันที่:** คอลัมน์ `DATE` เก็บเป็น UTC ทั้งหมด ฝั่งหน้าบ้านใช้สตริงไทยแบบสั้น เช่น `"1 ธ.ค. 69"` (รายการ) และ `"มี.ค. 2570"` (กำหนดเป้าหมาย) แปลงด้วย `lib/thai-date.ts`
- **งบประมาณ:** 1:1 กับหมวด**รายจ่าย** หมวดรายจ่ายใหม่ได้ `Budget` เริ่มต้น 2,000 อัตโนมัติ
- **การลบ:** ลบหมวดที่ยังมีรายการใช้อยู่ไม่ได้ (เซิร์ฟเวอร์ข้ามไปเฉยๆ) ลบหมวดแล้วลบ `Budget` ของหมวดนั้นด้วย
- **อ้างอิงด้วยชื่อ:** หน้าบ้านอ้าง category/method ด้วย**ชื่อ** (ไม่ใช่ id) `Category.name` และ `PaymentMethod.name` จึง unique ทั้งตาราง
- **รูปโปรไฟล์:** เก็บเป็น data URL (jpeg/png/webp) ที่ย่อเหลือ ~256px ใน `Preferences.avatar` ไม่ใช้ Supabase Storage
- **ข้อมูลเริ่มต้น:** `prisma/seed.ts` ใส่เฉพาะค่าเริ่มต้น (7 หมวด, 4 งบ, 4 ช่องทางชำระเงิน, ค่าตั้ง) แบบ idempotent ไม่มีรายการตัวอย่าง
- **ความปลอดภัยระดับตาราง:** เปิด RLS ทุกตารางรวม `_prisma_migrations` และ**ไม่สร้าง policy** (`prisma/enable-rls.sql`) ต้องรันซ้ำเมื่อ migration สร้างตารางใหม่

### รูปแบบที่หน้าบ้านเห็น (`FinanceState`)
`{ profile, transactions[], categories[], budgets[], goals[], paymentMethods[], preferences }` ประกอบใน `queries.ts → loadFinanceState()` โดยแปลง relation เป็นชื่อ แปลง Decimal เป็น number และแปลงวันที่เป็นสตริงไทย

### Migration
`prisma/migrations/` มี 2 ชุด: `…_init` และ `20261208120000_add_profile` (เพิ่ม `displayName`, `avatar`) ใช้ `prisma migrate deploy` กับ `DIRECT_URL` (session pooler/direct)
หลังเปลี่ยน schema: migrate → `npm run db:generate` → รีสตาร์ท dev server (Prisma client ถูกแคชใน dev)

---

## 4. API Contract

ระบบ**ไม่มี REST/GraphQL API** ใช้ Server Actions ของ Next เป็นช่องทางเดียว Server Action คือ endpoint แบบ POST ที่ใครก็ยิงได้ ทุกตัวจึงตรวจสิทธิ์และ input เองในเซิร์ฟเวอร์

### 4.1 สิทธิ์เข้าถึง (ทุก request)
1. `proxy.ts` (ทุกเส้นทางยกเว้น `_next/static`, `_next/image`, `favicon.ico`, `manifest.webmanifest` และไฟล์รูป): รีเฟรช session, `getClaims()` ถ้าไม่มี claims และไม่ใช่ `/login` → redirect `/login` (เป็นการตรวจแบบเร็ว)
2. `(app)/layout.tsx`: `requireUser()` ใช้ `getUser()` ถามเซิร์ฟเวอร์ Auth ตรวจ token จริง
3. Server Action ทุกตัวในกลุ่มข้อมูล: `assertAccess()` = มี `DATABASE_URL` **และ** `getAllowedUser()` ไม่ใช่ null
4. `ALLOWED_EMAIL`: ถ้าตั้งค่า ยอมเฉพาะอีเมลนี้ (เทียบแบบไม่สนตัวพิมพ์)

### 4.2 Auth actions (`app/login/actions.ts`)

| Action | Input | ผลลัพธ์ |
|---|---|---|
| `signIn(prev, formData)` | `email`, `password` | สำเร็จ → redirect `/` · ล้มเหลว → `{ error }` (ข้อความเดียวกันทุกกรณี: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" ไม่บอกว่าอีเมลมีอยู่หรือไม่) · อีเมลไม่อยู่ใน allowlist → signOut แล้วคืน error เดียวกัน |
| `signOut()` | — | ล้าง session แล้ว redirect `/login` |

### 4.3 Data actions (`features/finance/actions.ts`)

| Action | Input | ผลลัพธ์ |
|---|---|---|
| `applyFinanceAction(action: FinanceAction)` | ดูตารางด้านล่าง | `FinanceState` ล่าสุดทั้งก้อน หรือ throw `Error` |
| `refreshFinanceState()` | — | `FinanceState` ล่าสุดทั้งก้อน (ใช้ซิงก์หลังบันทึกไม่สำเร็จ) |

`FinanceAction` แต่ละชนิดและพฤติกรรมฝั่งเซิร์ฟเวอร์:

| `type` | Payload | การตรวจ / พฤติกรรม |
|---|---|---|
| `transaction/add` | `transaction { type, category, method, date, title, amount, note }` | `title` ≤200, `amount` > 0 และ < 1e10, `note` ตัดที่ 500, `date` เป็นสตริงไทย; หา category (ชื่อ+ประเภท) และ method จากชื่อ ไม่พบ → error; **ไม่ใช้ `id` จาก client** |
| `transaction/remove` | `id` | `id` เป็นจำนวนเต็มบวก; `deleteMany` (ไม่มีรายการก็ไม่ error) |
| `budget/setLimit` | `category` (ชื่อ), `limit` | เฉพาะหมวดรายจ่าย; `limit` ≥ 0; upsert |
| `goal/add` | `goal { title, target, saved, deadline }` | `target` > 0; `saved` ถูกจำกัดไม่เกิน `target`; `deadline` สตริงไทย |
| `goal/deposit` | `id`, `amount` | `amount` > 0; ทำใน transaction; `saved` ไม่เกิน `target` |
| `category/add` | `category { name, type, icon, tone }` | `name` ≤100, `tone`/`type` ต้องอยู่ใน enum; ชื่อซ้ำ → ไม่ทำอะไร; หมวดรายจ่ายสร้าง `Budget` 2,000 ให้ด้วย |
| `category/remove` | `id` | มีรายการใช้อยู่ → ไม่ลบ; ไม่งั้นลบ `Budget` + `Category` ใน transaction |
| `paymentMethod/toggle` | `id` | สลับ `enabled` |
| `preferences/update` | `patch` (บางฟิลด์) | `currency` ∈ {THB, USD}, `dateFormat` ∈ {TH, EN}, boolean อื่นๆ; upsert `id = 1` |
| `profile/update` | `patch { name?, avatar? }` | `name` ≤50 ว่างได้; `avatar` เป็น `null` หรือ data URL `image/(jpeg\|png\|webp);base64` ยาวไม่เกิน 200,000 ตัวอักษร (ไม่รับ SVG); upsert `id = 1` |
| `reset` | — | ลบรายการและเป้าหมายทั้งหมดใน transaction; **เก็บ**หมวด งบ ช่องทางชำระเงิน ค่าตั้ง และโปรไฟล์ |
| `sync` | — | ใช้ฝั่ง client เท่านั้น เซิร์ฟเวอร์ตอบ `Unsupported action` |

### 4.4 ข้อผิดพลาด
Server Action ส่งข้อผิดพลาดด้วยการ `throw new Error(message)` ข้อความที่พบ: `Invalid <field>`, `Invalid id`, `Unauthorized`, `DATABASE_URL is not set`, `Unknown category or payment method`, `Unknown category`, `Unsupported action`
(บน production Next ซ่อนข้อความ หน้าบ้านเห็นแค่ digest) หน้าบ้านจับ error แล้วเรียก `refreshFinanceState()` เพื่อดึงข้อมูลจริงกลับมา **ยังไม่มีการแจ้งผู้ใช้** ว่าบันทึกไม่สำเร็จ

### 4.5 ข้อตกลงด้านพฤติกรรม
- **ลำดับ:** Server Action ถูกเรียกทีละตัวตามลำดับ ผลของตัวสุดท้ายคือสถานะล่าสุด หน้าบ้านจึงใช้ตัวนับ `pending` และ sync เมื่อเหลือ 0
- **Idempotency:** การเพิ่ม (`transaction/add`, `goal/add`) **ไม่ idempotent** ส่งซ้ำ = เพิ่มซ้ำ
- **ขนาดผลลัพธ์:** ทุก action คืน state ทั้งก้อน (ทุกรายการ รวมรูปโปรไฟล์)

---

## 5. Key Flows

### 5.1 เข้าสู่ระบบ

```mermaid
sequenceDiagram
  participant B as เบราว์เซอร์
  participant P as proxy.ts
  participant S as Server Action signIn
  participant A as Supabase Auth
  B->>P: GET /
  P->>A: getClaims() (จาก cookie)
  A-->>P: ไม่มี claims
  P-->>B: 307 → /login
  B->>S: POST email + password
  S->>A: signInWithPassword
  A-->>S: user + session
  S->>S: ตรวจ ALLOWED_EMAIL
  S-->>B: set cookie sb-<ref>-auth-token, redirect /
```

### 5.2 เปิดหน้า (ผู้ใช้ที่ล็อกอินแล้ว)

```mermaid
sequenceDiagram
  participant B as เบราว์เซอร์
  participant N as Next (container)
  participant A as Supabase Auth
  participant D as Postgres
  B->>N: GET /
  N-->>B: static shell + skeleton (Suspense fallback)
  N->>A: getUser() ตรวจ token
  N->>D: อ่านทุกตาราง (Promise.all)
  N-->>B: stream เนื้อหา + state เริ่มต้น
  B->>B: FinanceProvider เริ่มจาก initialState
```

### 5.3 เพิ่มรายการ (optimistic update + sync)

```mermaid
sequenceDiagram
  participant UI as ฟอร์ม
  participant R as reducer (client)
  participant SA as applyFinanceAction
  participant D as Postgres
  UI->>R: dispatch(transaction/add)
  R-->>UI: แสดงรายการทันที (id ชั่วคราว)
  UI->>SA: ส่ง action (pending +1)
  SA->>SA: assertAccess + validate
  SA->>D: insert
  SA->>D: loadFinanceState()
  SA-->>UI: state จริงทั้งก้อน (pending -1)
  UI->>R: sync เมื่อ pending = 0 (แทนที่ id ชั่วคราวด้วย id จริง)
```

กรณีล้มเหลว: `applyFinanceAction` throw → หน้าบ้านเรียก `refreshFinanceState()` แล้ว `sync` ทำให้รายการที่เพิ่งเพิ่ม (ไม่ได้บันทึก) หายไปเอง โดยไม่มีข้อความแจ้ง

### 5.4 เปลี่ยนรูปโปรไฟล์
เลือกไฟล์ → `resizeToAvatar(file, 256)` ย่อและแปลงเป็น JPEG data URL ในเบราว์เซอร์ → `dispatch(profile/update)` → เซิร์ฟเวอร์ตรวจรูปแบบและขนาด → เก็บใน `Preferences.avatar` → sidebar อ่านจาก `state.profile`

### 5.5 ปล่อยเวอร์ชันใหม่
1. (ถ้าแก้ schema) รัน `npm run db:deploy` จากเครื่อง แล้วตรวจ/รัน `enable-rls.sql` สำหรับตารางใหม่
2. `git tag vX.Y.Z` + `git push origin vX.Y.Z`
3. CI: check → build image (ฝังค่า `NEXT_PUBLIC_*` จาก secrets) → deploy (รอผู้อนุมัติถ้าตั้งไว้ใน environment `production`)
4. บน VPS: `docker load` → `docker compose up -d` (ต้องมี `server.env` มิฉะนั้น job หยุดก่อนเริ่ม)
5. ตรวจ `docker logs big-tracker` และเปิดเว็บ

### 5.6 ติดตั้งเป็นแอปมือถือ
เปิดผ่าน HTTPS → เบราว์เซอร์ดึง `/manifest.webmanifest` (ไม่ส่ง cookie จึงต้องยกเว้นจาก proxy) → ผู้ใช้เลือก "ติดตั้งแอป" / "เพิ่มไปยังหน้าจอโฮม" → เปิดแบบเต็มจอ ไม่มี service worker จึงต้องออนไลน์ตลอด

---

## 6. Risks

ระดับ: **สูง** = ควรแก้ก่อนใช้งานจริงต่อเนื่อง · **กลาง** = ควรแก้เมื่อมีเวลา · **ต่ำ** = รับรู้ไว้

### ความปลอดภัย

| # | ระดับ | ความเสี่ยง | ผลกระทบ | แนวทางลด |
|---|---|---|---|---|
| S1 | สูง | `isAllowedEmail` **ปล่อยผ่านทุกคน ถ้าไม่ได้ตั้ง `ALLOWED_EMAIL`** (fail-open) ถ้าลืมใส่ใน `server.env` ชั้นป้องกันเสริมจะหายไปโดยไม่มีสัญญาณ | ผู้ใช้ Supabase คนไหนก็ตามที่ล็อกอินได้ จะเข้าข้อมูลได้ (ปัจจุบันกันไว้ด้วยการปิด sign-ups) | ให้ fail-closed ใน production (ไม่มีค่า = ปฏิเสธ) และให้ deploy ตรวจว่า `server.env` มีตัวแปรที่จำเป็น |
| S2 | กลาง | ถ้ารัน Supabase ที่ยังเปิด sign-ups ได้ ใครก็สมัครได้ (ต้องพึ่งการตั้งค่าใน dashboard ที่ตรวจจากโค้ดไม่ได้) | เสี่ยงร่วมกับ S1 | ยืนยันว่าปิด sign-ups แล้ว บันทึกไว้เป็นขั้นตอนตรวจหลัง deploy |
| S3 | กลาง | RLS เปิดด้วยมือผ่าน SQL editor ตารางใหม่จาก migration **ไม่ได้เปิดให้เอง** | ตารางใหม่เปิดโล่งทาง REST ด้วย publishable key | รัน `enable-rls.sql` ทุกครั้งที่เพิ่มตาราง หรือใส่ไว้ใน migration |
| S4 | กลาง | `DATABASE_URL` เก็บเป็นไฟล์ข้อความบน VPS; SSH key ของ deploy อยู่ใน GitHub secrets | หลุดแล้วเข้าฐานข้อมูล/VPS ได้ | `chmod 600`, key เฉพาะ deploy, ตั้ง required reviewers ใน environment `production` |
| S5 | ต่ำ | Login ไม่มี rate limit ของแอปเอง (พึ่งขีดจำกัดของ Supabase) | เดารหัสผ่านได้ในอัตราที่ Supabase อนุญาต | รหัสผ่านยาว, พิจารณา CAPTCHA/MFA |

### ความถูกต้องของข้อมูล

| # | ระดับ | ความเสี่ยง | ผลกระทบ | แนวทางลด |
|---|---|---|---|---|
| D1 | สูง | กราฟแนวโน้ม (`trend-chart`), ตัวเลข "เทียบเดือนก่อน" (`analytics-kpis`) และ `spending-overview` ใช้ `monthlyTrend` ที่ **ฝังเป็นข้อมูลตัวอย่าง** | เห็นตัวเลขที่ไม่ใช่ของจริงในหน้าที่ดูเหมือนข้อมูลจริง | คำนวณจากรายการจริงด้วย selector (group by เดือน) |
| D2 | กลาง | reducer ฝั่งหน้าบ้านถือว่าซ้ำเมื่อ (ประเภท+ชื่อ) ตรงกัน แต่ฐานข้อมูลบังคับ `name` unique ทั้งตาราง | เพิ่มหมวดรายรับชื่อเดียวกับหมวดรายจ่าย: UI แสดงว่าเพิ่มแล้ว แต่เซิร์ฟเวอร์ข้าม แล้ว sync ทำให้หายเอง | ให้ validation ตรงกัน แจ้งผู้ใช้เมื่อชื่อซ้ำ |
| D3 | กลาง | ล้มเหลวแบบเงียบ: บันทึกไม่สำเร็จ → รายการหายหลัง sync โดยไม่มีข้อความ | ผู้ใช้คิดว่าบันทึกแล้ว | แสดง toast เมื่อ action ล้มเหลว |
| D4 | กลาง | ถ้ามี Supabase แต่ไม่มี `DATABASE_URL` (ตั้งค่า env ผิด) → ล็อกอินผ่านแต่ `persist = false` แอปใช้ข้อมูลตัวอย่างในหน่วยความจำ | เพิ่มข้อมูลแล้วหายเมื่อรีเฟรช โดยไม่มี error | ใน production ถ้าไม่มี `DATABASE_URL` ให้ล้มเหลวชัดเจน ไม่เข้าโหมดสาธิต |
| D5 | ต่ำ | เงินแปลงเป็น `number` (ทศนิยมลอยตัว) ฝั่งหน้าบ้านก่อนรวม/เฉลี่ย | ปัดเศษคลาดเคลื่อนระดับสตางค์ในผลรวมที่ยาวมาก | ปัดผลรวมเป็น 2 ตำแหน่งตอนแสดง หรือคำนวณเป็นสตางค์ (จำนวนเต็ม) |
| D6 | ต่ำ | วันที่ใช้สตริงไทยแบบสั้น (ปี พ.ศ. 2 หลัก = 2500+yy) | ข้ามศตวรรษ (พ.ศ. 2600+) ตีความผิด | ยังไม่กระทบจนกว่าปี 2600 ถ้าจะรองรับ ให้ส่ง ISO date แทน |

### ประสิทธิภาพและการขยาย

| # | ระดับ | ความเสี่ยง | ผลกระทบ | แนวทางลด |
|---|---|---|---|---|
| P1 | กลาง | ทุกหน้าโหลด**ทุกรายการ**ในครั้งเดียว และทุก action คืน state ทั้งก้อน (รวมรูปโปรไฟล์ได้ถึง 200,000 ตัวอักษร) | ช้าลงเรื่อยๆ ตามจำนวนรายการ/ทุกการบันทึก | แบ่งหน้า/จำกัดช่วงเวลา, คืนเฉพาะส่วนที่เปลี่ยน, แยกรูปโปรไฟล์ไปไว้ Storage |
| P2 | ต่ำ | Server Action ทำงานทีละตัว | บันทึกรัวๆ จะต่อคิว | ยอมรับได้สำหรับผู้ใช้คนเดียว |
| P3 | ต่ำ | โมเดลข้อมูลผูกกับผู้ใช้คนเดียว (ไม่มี `userId`) | ถ้าจะรองรับหลายผู้ใช้ ต้องแก้ schema ทุกตารางและเขียน RLS policy ใหม่ | ถ้าไม่มีแผนหลายผู้ใช้ ไม่ต้องทำอะไร |

### การ Deploy และปฏิบัติการ

| # | ระดับ | ความเสี่ยง | ผลกระทบ | แนวทางลด |
|---|---|---|---|---|
| O1 | สูง | **ไม่มีเอกสาร/ขั้นตอนสำรองข้อมูล** ข้อมูลการเงินอยู่ฐานข้อมูลเดียว | ข้อมูลหาย (ลบผิด, ปัญหาที่ผู้ให้บริการ) กู้คืนไม่ได้ | ตรวจนโยบายสำรองของแผน Supabase ที่ใช้ และ `pg_dump` สำรองเป็นระยะไปเก็บอีกที่ |
| O2 | กลาง | Migration เป็นขั้นตอนมือ แยกจาก CI ถ้าลืมก่อน release ที่แก้ schema โค้ดใหม่จะชนกับฐานข้อมูลเก่า (เช่น `Unknown argument`) | แอปพังหลัง deploy | ใส่ขั้นตอนเข้า checklist ของ release หรือเพิ่ม migrate job ที่ใช้ `DIRECT_URL` |
| O3 | กลาง | ค่า `NEXT_PUBLIC_*` ถูกฝังตอน build; CI ไม่ตรวจว่า secrets ครบ | image ที่ build ด้วยค่าว่างขึ้นได้แต่ใช้ไม่ได้ (เคยเจอ) | ให้ job build ล้มถ้า secret ว่าง |
| O4 | กลาง | `runner` stage ใน Dockerfile copy ไฟล์ทีละอย่าง ไฟล์ที่ `next start` ต้องใช้ตอนรัน (เช่น `next.config.ts`) ถ้าหลุดจะไม่มี error ตอน build (เคยเจอ `DYNAMIC_SERVER_USAGE`) | แอปพังเฉพาะตอนรันใน container | ทดสอบ `docker build` + รัน container ก่อน tag ใหม่, เพิ่มขั้นทดสอบใน CI |
| O5 | กลาง | VPS เดียว ไม่มี health check ใน compose ไม่มี monitoring/alert | ล่มแล้วไม่มีใครรู้; `restart: unless-stopped` ช่วยแค่กรณี process ตาย | เพิ่ม `healthcheck`, uptime monitor ภายนอก |
| O6 | กลาง | Rollback ต้องทำมือ (tag เก่า build ใหม่ หรือ `docker load` image เก่า) deploy ทับด้วย `compose up -d` มี downtime สั้นๆ | ปล่อยเวอร์ชันพังแล้วกลับยาก | เก็บ image เวอร์ชันก่อนหน้าบน VPS และบันทึกคำสั่ง rollback |
| O7 | ต่ำ | ไม่มี automated test ใน repo (มีแค่ lint, type-check, build) | ถดถอยเงียบๆ ใน reducer/validation/แปลงวันที่ | เพิ่ม unit test ให้ reducer, validators ใน `actions.ts`, `thai-date` |
| O8 | ต่ำ | ไม่ใช้แบบออฟไลน์ ไม่มี service worker | ไม่มีเน็ตเปิดไม่ได้ (ตั้งใจ เพื่อไม่ให้แสดงข้อมูลเก่า) | ยอมรับ หรือทำ read-only cache ภายหลัง |

### ลำดับที่แนะนำให้จัดการ
1. **S1** (fail-closed `ALLOWED_EMAIL`) และ **D4** (ไม่เข้าโหมดสาธิตใน production) — แก้เล็ก ผลต่อความปลอดภัยสูง
2. **O1** (สำรองข้อมูล)
3. **D1** (ทำกราฟจากข้อมูลจริง)
4. **D3** (แจ้งเมื่อบันทึกไม่สำเร็จ) และ **D2**
5. **O2–O4** (ทำให้ release ปลอดภัยขึ้น)
