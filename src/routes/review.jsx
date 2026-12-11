import { createFileRoute, Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import PageHeader from "@/components/workbench/PageHeader";
import Panel from "@/components/workbench/Panel";
import EmptyState from "@/components/workbench/EmptyState";
import ReviewCard from "@/components/workbench/ReviewCard";
import { useActingRole } from "@/components/workbench/ActingRole";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Review queue · SynergyFlow" },
      { name: "description", content: "Assessments awaiting authorised human review." },
    ],
  }),
  component: ReviewQueue,
});

function ReviewQueue() {
  const { identity, isReviewer } = useActingRole();

  const { data, loading, error, reload } = useRecords(async () => {
    const [assessments, sources, requirements, derivatives] = await Promise.all([
      base44.entities.EvidenceAssessment.list(),
      base44.entities.EvidenceSource.list(),
      base44.entities.EvidenceRequirement.list(),
      base44.entities.EvidenceDerivative.list(),
    ]);
    return { assessments, sources, requirements, derivatives };
  }, []);

  const queue = (data?.assessments ?? [])
    .filter((assessment) => assessment.review_status === "pending_review")
    .sort((a, b) => String(a.assessed_at).localeCompare(String(b.assessed_at)));

  const sourceFor = (id) => (data?.sources ?? []).find((source) => source.id === id) ?? null;
  const requirementFor = (id) => (data?.requirements ?? []).find((requirement) => requirement.id === id) ?? null;
  const derivativesFor = (id) => (data?.derivatives ?? []).filter((derivative) => derivative.evidence_source_id === id);

  return (
    <div className="max-w-[1180px]">
      <PageHeader
        eyebrow="Screen 4"
        title="Review queue"
        description="Assessments that need an authorised human decision. A machine assessment waits here; it never moves itself forward. Every decision requires a reason and records who decided, in what role, and when."
        actions={
          <span className="rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#86868b]">
            Acting: {identity.role}
          </span>
        }
      />

      {!isReviewer && (
        <div className="mb-5 rounded-[3px] border border-[#e8d9b4] bg-[#fbf3e2] px-3 py-2 text-[12px] leading-relaxed text-[#8a5a12]">
          You are acting as {identity.role}. Review actions are available only to the synthetic Reviewer role — switch it
          in the left rail to record a decision.
        </div>
      )}

      {loading && !data && (
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">Loading queue…</p>
      )}

      {error && <p className="text-[12px] text-[#9c3b32]">{error.message}</p>}

      {!loading && queue.length === 0 && (
        <Panel label="Review queue" title="Nothing awaiting review">
          <EmptyState
            title="Queue empty"
            description="Every assessment has been reviewed, or no assessment exists yet. An empty queue is a valid state."
          />
          <div className="mt-3">
            <Link
              to="/inbox"
              className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2"
            >
              Open the evidence inbox
            </Link>
          </div>
        </Panel>
      )}

      <div className="space-y-4">
        {queue.map((assessment) => (
          <ReviewCard
            key={assessment.id}
            assessment={assessment}
            evidence={sourceFor(assessment.evidence_source_id)}
            requirement={requirementFor(assessment.evidence_requirement_id)}
            derivatives={derivativesFor(assessment.evidence_source_id)}
            onDone={reload}
          />
        ))}
      </div>
    </div>
  );
}