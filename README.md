# big-expense-tracker
ระบบบันทึกรายรับ รายจ่าย

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. Data is kept in memory only and resets on refresh.

## Structure

- `app/` routes (`(app)` has the sidebar shell, `onboarding` does not)
- `components/ui`, `components/layout` shared UI and shell
- `features/` per-page modules plus `finance/` shared state
- `lib/` helpers
