import Field from "@/components/workbench/Field";
import StatusBadge from "@/components/workbench/StatusBadge";
import SimulatedTag from "@/components/workbench/SimulatedTag";
import EmptyState from "@/components/workbench/EmptyState";
import Panel from "@/components/workbench/Panel";
import { fmtDateTime } from "@/lib/workbench";

export default function AssessmentsPanel({ assessments, requirements }) {
  const requirementLabel = (id) => {
    const match = requirements.find((r) => r.id === id);
    return match ? `${match.requirement_id} v${match.rule_version}` : "no requirement";
  };

  return (
    <Panel
      tone="neutral"
      label="Assessment — contextual, not authority"
      title="What the evidence is taken to mean in this context"
      description="Outcomes include insufficient, unresolved, irrelevant and disputed: these are legitimate results, not errors."
    >
      {assessments.length === 0 ? (
        <EmptyState
          title="Not yet assessed"
          description="No assessment has been made against a contextual requirement."
        />
      ) : (
        <div className="space-y-3">
          {assessments.map((assessment) => {
            const machine = assessment.machine_generated;
            return (
              <article
                key={assessment.id}
                className={
                  machine
                    ? "rounded-[3px] border border-dashed border-[#e8d9b4] bg-[#fdfaf1] p-3"
                    : "rounded-[3px] border border-[#17181a] bg-white p-3"
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-[#17181a]">{assessment.assessment_id}</span>
                    <StatusBadge kind="outcome" value={assessment.outcome} />
                    {machine ? (
                      <span className="rounded-[2px] border border-[#dcc79a] bg-[#fbf5e6] px-1.5 py-[3px] font-mono text-[9px] uppercase tracking-[0.1em] text-[#7a5a12]">
                        Machine-generated — not authoritative
                      </span>
                    ) : (
                      <span className="rounded-[2px] border border-[#17181a] bg-[#17181a] px-1.5 py-[3px] font-mono text-[9px] uppercase tracking-[0.1em] text-white">
                        Human assessment
                      </span>
                    )}
                    <StatusBadge kind="review" value={assessment.review_status} />
                  </div>
                  {machine && <SimulatedTag short />}
                </div>

                <p className="mt-2 text-[12.5px] leading-relaxed text-[#3f3f3c]">{assessment.explanation}</p>

                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Assessed against" value={requirementLabel(assessment.evidence_requirement_id)} />
                  <Field label="Assessed by" value={assessment.assessed_by} />
                  <Field label="Assessed at" value={fmtDateTime(assessment.assessed_at)} />
                  <Field label="Confidence / uncertainty" value={assessment.confidence_or_uncertainty} />
                  {assessment.supersedes_assessment_id && (
                    <Field label="Supersedes" value={assessment.supersedes_assessment_id} />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Panel>
  );
}