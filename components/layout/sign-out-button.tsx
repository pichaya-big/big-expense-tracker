import { signOut } from "@/app/login/actions";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        aria-label="ออกจากระบบ"
        title="ออกจากระบบ"
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          className,
        )}
      >
        <Icon name="logout" />
      </button>
    </form>
  );
}
