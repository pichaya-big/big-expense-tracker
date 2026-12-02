"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useFinance } from "@/features/finance/finance-provider";
import { goalProgress } from "@/features/finance/selectors";
import { formatTHBShort } from "@/lib/format";

const DEPOSIT = 1000;

export function GoalsCard() {
  const { state, dispatch } = useFinance();

  return (
    <Card as="article">
      <CardHeader
        title="เป้าหมายการออมเงิน"
        description="กดเติมเงินออมเพื่ออัปเดตความคืบหน้า"
        action={<Badge mono className="shrink-0">{state.goals.length}</Badge>}
      />

      {state.goals.length === 0 ? (
        <p className="py-gutter-md text-center font-body text-body-sm text-on-surface-variant">
          ยังไม่มีเป้าหมาย — สร้างเป้าหมายแรกจากฟอร์มด้านล่างได้เลย
        </p>
      ) : (
        <ul className="flex flex-col gap-gutter-md">
          {state.goals.map((goal) => {
            const pct = goalProgress(goal);
            const done = goal.saved >= goal.target;
            return (
              <li
                key={goal.id}
                className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant/40 bg-surface-low p-gutter-md"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface">{goal.title}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">กำหนดเป้าหมาย {goal.deadline}</span>
                  </div>
                  <Badge tone="success" mono>{pct}%</Badge>
                </div>
                <ProgressBar value={pct} tone="success" label={`ความคืบหน้า ${goal.title}`} />
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-md tabular-nums text-on-surface">
                    {formatTHBShort(goal.saved)}{" "}
                    <span className="text-on-surface-variant">/ {formatTHBShort(goal.target)}</span>
                  </span>
                  <Button
                    variant="secondary"
                    compact
                    icon="add"
                    disabled={done}
                    onClick={() => dispatch({ type: "goal/deposit", id: goal.id, amount: DEPOSIT })}
                    className="text-primary"
                  >
                    {done ? "ครบเป้าหมายแล้ว" : `เติม ${formatTHBShort(DEPOSIT)}`}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
