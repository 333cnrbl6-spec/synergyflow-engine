import { cn } from "@/lib/utils";

export default function SimulatedTag({ className, short = false }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] border border-[#e8d9b4] bg-[#fbf5e6] px-1.5 py-1 font-mono text-[9px] uppercase leading-none tracking-[0.1em] text-[#7a5a12]",
        className,
      )}
    >
      {short ? "Simulated output — not external AI analysis" : "Simulated processing output — not external AI analysis"}
    </span>
  );
}