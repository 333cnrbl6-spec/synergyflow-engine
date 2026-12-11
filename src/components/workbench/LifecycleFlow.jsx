import { LIFECYCLE_NOTE } from "@/lib/workbench";

const STEPS = [
  { key: "source", title: "Original evidence", sub: "EvidenceSource · immutable", cls: "border-[#cfdae3] bg-[#eef2f6] text-[#33526b]" },
  { key: "derivative", title: "Derived information", sub: "EvidenceDerivative · simulated", cls: "border-[#e8d9b4] bg-[#fbf5e6] text-[#7a5a12]" },
  { key: "assessment", title: "Assessment", sub: "EvidenceAssessment · in context", cls: "border-[#dcdbd4] bg-[#f3f2ee] text-[#55565a]" },
  { key: "decision", title: "Human decision", sub: "EvidenceDecision · authorised", cls: "border-[#17181a] bg-[#17181a] text-white" },
];

export default function LifecycleFlow() {
  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        {STEPS.map((step, index) => (
          <div key={step.key} className="flex min-w-0 flex-1 items-stretch gap-2">
            <div className={`flex min-w-0 flex-1 flex-col justify-between rounded-[3px] border px-3 py-2.5 ${step.cls}`}>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] opacity-70">Step {index + 1}</p>
              <p className="mt-1.5 text-[12.5px] font-medium leading-tight">{step.title}</p>
              <p className="mt-0.5 font-mono text-[9px] leading-tight opacity-70">{step.sub}</p>
            </div>
            {index < STEPS.length - 1 && (
              <span className="hidden shrink-0 items-center font-mono text-[11px] text-[#b3b2aa] sm:flex">→</span>
            )}
          </div>
        ))}
      </div>
      <p className="mt-3 max-w-3xl text-[11.5px] leading-relaxed text-[#86868b]">{LIFECYCLE_NOTE}</p>
    </div>
  );
}