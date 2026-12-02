import { Icon } from "@/components/ui/icon";
import { ExportButton } from "./export-button";

interface PageHeaderProps {
  title: string;
  description: string;
}

/**
 * Page title row shared by all workspace pages.
 * The ledger only holds December 2569, so earlier months are disabled
 * rather than pretending to switch data.
 */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="text-balance font-headline text-headline-lg text-on-surface">{title}</h1>
        <p className="text-pretty font-body text-body-md text-on-surface-variant">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm">
        <div className="tactile-well inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant/50 bg-surface-low px-gutter-md py-2">
          <Icon name="calendar_month" className="text-primary" />
          <select
            aria-label="เลือกเดือนที่แสดงผล"
            defaultValue="2026-12"
            className="cursor-pointer bg-transparent pr-2 font-label text-label-lg text-on-surface focus:outline-none"
          >
            <option value="2026-12">ธันวาคม 2569</option>
            <option value="2026-11" disabled>
              พฤศจิกายน 2569 (ไม่มีข้อมูล)
            </option>
            <option value="2026-10" disabled>
              ตุลาคม 2569 (ไม่มีข้อมูล)
            </option>
          </select>
        </div>
        <ExportButton />
      </div>
    </header>
  );
}
