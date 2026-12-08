import { cn } from "@/lib/cn";

interface AvatarProps {
  name: string;
  src: string | null;
  className?: string;
}

/** รูปโปรไฟล์ ถ้ายังไม่มีรูปแสดงตัวอักษรแรกของชื่อ (ไม่มีชื่อแสดง "ผ") */
export function Avatar({ name, src, className }: AvatarProps) {
  const size = "size-10 shrink-0 rounded-full";

  if (src) {
    return (
      // data URL ที่ย่อแล้ว ไม่ผ่าน next/image
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className={cn(size, "object-cover", className)} />
    );
  }

  // Array.from กันการตัดกลางตัวอักษรไทยที่มีสระ/วรรณยุกต์ประกอบ
  const initial = Array.from(name.trim())[0] ?? "ผ";
  return (
    <span
      aria-hidden="true"
      className={cn(
        size,
        "flex items-center justify-center bg-surface-variant font-headline text-title-md text-on-surface-variant",
        className,
      )}
    >
      {initial}
    </span>
  );
}
