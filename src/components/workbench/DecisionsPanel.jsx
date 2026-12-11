import Panel from "@/components/workbench/Panel";
import Field from "@/components/workbench/Field";
import StatusBadge from "@/components/workbench/StatusBadge";
import EmptyState from "@/components/workbench/EmptyState";
import { fmtDateTime } from "@/lib/workbench";

export default function DecisionsPanel({ decisions, assessments = [] }) {
  const current = decisions.find((d) => !d.superseded_by_decision_id) ?? null;
  const assessmentLabel = (id) => assessments.find((assessment) => assessment.id === id)?.assessment_id ?? "—";

  return (
    <Panel
      tone="human"
      label="Authorised human decision"
      title="Decisions, reasons and authority"
      description="Only a named human authority can create these. A machine assessment cannot authorise itself, and no automated process can record an accepted decision."
      actions={
        current ? (
          <StatusBadge kind="decision" value={current.decision} className="border-white/40 bg-white/10 text-white" />
        ) : null
      }
    >
      {decisions.length === 0 ? (
        <div className="rounded-[3px] border border-dashed border-[#dcdbd4] bg-[#faf9f6] px-4 py-6 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">No decision recorded</p>
          <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-[#86868b]">
            This evidence has no authorised outcome. Upload and successful processing do not create one.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {decisions.map((decision) => (
            <article
              key={decision.id}
              className={
                decision.superseded_by_decision_id
                  ? "rounded-[3px] border border-[#dcdbd4] bg-[#f7f6f2] p-3 opacity-90"
                  : "rounded-[3px] border border-[#17181a] bg-white p-3"
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-[#17181a]">{decision.decision_id}</span>
                  <StatusBadge kind="decision" value={decision.decision} />
                  {decision.superseded_by_decision_id ? (
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a8a79f]">
                      superseded by {decision.superseded_by_decision_id}
                    </span>
                  ) : (
                    <span className="rounded-[2px] border border-[#17181a] bg-[#17181a] px-1.5 py-[3px] font-mono text-[9px] uppercase tracking-[0.1em] text-white">
                      Current
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-2 text-[12.5px] leading-relaxed text-[#3f3f3c]">{decision.decision_reason}</p>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Decision maker" value={decision.decision_maker} />
                <Field label="Authority" value={decision.decision_maker_role} />
                <Field label="Timestamp" value={fmtDateTime(decision.decision_timestamp)} />
                <Field label="Evidence / version relied upon" value={decision.evidence_version_reference} />
                <Field
                  label="Requirement relied upon"
                  value={`${decision.requirement_reference || "—"} v${decision.requirement_version || "—"}`}
                />
                <Field label="Assessment relied upon" value={assessmentLabel(decision.assessment_id)} />
              </div>
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}