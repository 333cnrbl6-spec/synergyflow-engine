import { cn } from "@/lib/utils";

const TONES = {
  neutral: { wrap: "border-[#e0dfd9] bg-white", head: "border-[#e0dfd9] bg-[#faf9f6]", label: "text-[#86868b]" },
  source: { wrap: "border-[#cfdae3] bg-white", head: "border-[#cfdae3] bg-[#eef2f6]", label: "text-[#33526b]" },
  machine: { wrap: "border-dashed border-[#e8d9b4] bg-[#fdfaf1]", head: "border-[#e8d9b4] bg-[#fbf5e6]", label: "text-[#7a5a12]" },
  human: { wrap: "border-[#17181a] bg-white", head: "border-[#17181a] bg-[#17181a]", label: "text-[#a5a49d]" },
};

export default function Panel({ tone = "neutral", label, title, description, actions, children, className }) {
  const theme = TONES[tone] ?? TONES.neutral;
  const onInk = tone === "human";

  return (
    <section className={cn("overflow-hidden rounded-[3px] border", theme.wrap, className)}>
      <header className={cn("flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3 sm:px-5", theme.head)}>
        <div className="min-w-0">
          {label && <p className={cn("font-mono text-[9px] uppercase tracking-[0.18em]", theme.label)}>{label}</p>}
          {title && (
            <h2 className={cn("mt-1 font-display text-[16.5px] leading-tight", onInk ? "text-white" : "text-[#17181a]")}>
              {title}
            </h2>
          )}
          {description && (
            <p className={cn("mt-1 max-w-2xl text-[11.5px] leading-relaxed", onInk ? "text-[#b9b8b2]" : "text-[#6d6d68]")}>
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>
      <div className="px-4 py-4 sm:px-5">{children}</div>
    </section>
  );
}