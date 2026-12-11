import { BADGES, humanise } from "@/lib/workbench";
import { cn } from "@/lib/utils";

const FALLBACK = "border-[#dcdbd4] bg-[#f3f2ee] text-[#55565a]";

export default function StatusBadge({ kind = "status", value, className }) {
  const meta = BADGES[kind]?.[value] ?? { label: humanise(value), cls: FALLBACK };
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-[2px] border px-1.5 py-[3px] font-mono text-[9px] uppercase leading-none tracking-[0.1em]",
        meta.cls,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}