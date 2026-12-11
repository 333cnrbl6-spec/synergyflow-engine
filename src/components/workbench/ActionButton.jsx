import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "border-[#17181a] bg-[#17181a] text-white hover:bg-[#2f3035]",
  secondary: "border-[#d6d5ce] bg-white text-[#17181a] hover:border-[#17181a]",
  danger: "border-[#e3c3bd] bg-[#fbeeec] text-[#9c3b32] hover:border-[#9c3b32]",
  warn: "border-[#e8d9b4] bg-[#fbf3e2] text-[#8a5a12] hover:border-[#8a5a12]",
};

export default function ActionButton({ variant = "secondary", className, children, ...props }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-[3px] border px-2.5 py-1.5 font-mono text-[9.5px] uppercase leading-none tracking-[0.1em] transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}