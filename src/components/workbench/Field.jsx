import { cn } from "@/lib/utils";

export default function Field({ label, value, mono = true, className, children }) {
  const empty = value === null || value === undefined || value === "";
  return (
    <div className={cn("min-w-0", className)}>
      <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#a8a79f]">{label}</p>
      <div className={cn("mt-1 break-words text-[12.5px] leading-snug text-[#17181a]", mono && "font-mono")}>
        {children ?? (empty ? <span className="text-[#b3b2aa]">not reported</span> : value)}
      </div>
    </div>
  );
}