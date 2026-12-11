import { createFileRoute, Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import PageHeader from "@/components/workbench/PageHeader";
import Panel from "@/components/workbench/Panel";
import Field from "@/components/workbench/Field";
import StatusBadge from "@/components/workbench/StatusBadge";
import SourcePanel from "@/components/workbench/SourcePanel";
import ProcessingPanel from "@/components/workbench/ProcessingPanel";
import DerivativesPanel from "@/components/workbench/DerivativesPanel";
import RequirementsPanel from "@/components/workbench/RequirementsPanel";
import AssessmentsPanel from "@/components/workbench/AssessmentsPanel";
import DecisionsPanel from "@/components/workbench/DecisionsPanel";
import DecisionCorrection from "@/components/workbench/DecisionCorrection";
import VersionsPanel from "@/components/workbench/VersionsPanel";
import { humanise } from "@/lib/workbench";

export const Route = createFileRoute("/evidence/$evidenceId")({
  head: () => ({
    meta: [
      { title: "Evidence detail · SynergyFlow" },
      { name: "description", content: "Source, processing, derivatives, requirements, assessments, decisions and versions." },
    ],
  }),
  component: EvidenceDetail,
});

function EvidenceDetail() {
  const { evidenceId } = Route.useParams();

  const { data, loading, error, reload } = useRecords(async () => {
    const source = await base44.entities.EvidenceSource.get(evidenceId);
    const [jobs, derivatives, assessments, decisions, versions, contexts, requirements] = await Promise.all([
      base44.entities.ProcessingJob.filter({ evidence_source_id: evidenceId }),
      base44.entities.EvidenceDerivative.filter({ evidence_source_id: evidenceId }),
      base44.entities.EvidenceAssessment.filter({ evidence_source_id: evidenceId }),
      base44.entities.EvidenceDecision.filter({ evidence_source_id: evidenceId }),
      base44.entities.EvidenceVersion.filter({ evidence_source_id: evidenceId }),
      base44.entities.ContextRecord.filter({ context_id: source.operational_context_id }),
      base44.entities.EvidenceRequirement.filter({ context_id: source.operational_context_id }),
    ]);
    return {
      source,
      jobs,
      derivatives,
      assessments,
      decisions,
      versions,
      context: contexts[0] ?? null,
      requirements,
    };
  }, [evidenceId]);

  if (loading && !data) {
    return <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">Loading evidence record…</p>;
  }

  if (error) {
    return (
      <div className="max-w-xl">
        <Panel label="Record unavailable" title="This evidence record could not be opened">
          <p className="text-[12.5px] leading-relaxed text-[#55565a]">{error.message}</p>
          <Link
            to="/inbox"
            className="mt-3 inline-block font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2"
          >
            Back to the evidence inbox
          </Link>
        </Panel>
      </div>
    );
  }

  const current = data.decisions.find((decision) => !decision.superseded_by_decision_id) ?? null;

  return (
    <div className="max-w-[1180px]">
      <div className="mb-5">
        <Link
          to="/inbox"
          className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#86868b] underline decoration-[#dcdbd4] underline-offset-2 hover:text-[#17181a]"
        >
          ← Evidence inbox
        </Link>
      </div>

      <PageHeader
        eyebrow={`${data.source.evidence_id} · ${humanise(data.source.evidence_type)}`}
        title={data.source.title}
        description="Seven sections, deliberately separated: original source, processing, derivatives, requirements, assessments, decisions and version history. Nothing below rewrites anything above it."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge kind="status" value={data.source.current_status} />
            {current ? (
              <StatusBadge kind="decision" value={current.decision} />
            ) : (
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a8a79f]">no decision</span>
            )}
            <Link to="/review">
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2">
                Review queue
              </span>
            </Link>
          </div>
        }
      />

      <div className="space-y-6">
        <SourcePanel source={data.source} context={data.context} />

        <ProcessingPanel jobs={data.jobs} evidence={data.source} onDone={reload} />

        <DerivativesPanel derivatives={data.derivatives} evidence={data.source} jobs={data.jobs} />

        <RequirementsPanel requirements={data.requirements} />

        <AssessmentsPanel assessments={data.assessments} requirements={data.requirements} />

        <div>
          <DecisionsPanel decisions={data.decisions} assessments={data.assessments} />
          {current && <DecisionCorrection decision={current} onDone={reload} />}
        </div>

        {data.context && (
          <Panel
            tone="neutral"
            label="Downstream boundary — demonstration only"
            title={`${data.context.context_id} · ${data.context.context_title}`}
            description="This context record is not part of the shared spine. It exists to show what the spine authorises downstream."
          >
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge kind="downstream" value={data.context.downstream_state} />
              <span className="font-mono text-[10.5px] text-[#86868b]">
                authorised by {data.context.authorised_by_decision_id || "—"}
              </span>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[#55565a]">{data.context.note}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field label="Context type" value={humanise(data.context.context_type)} />
              <Field label="Context id" value={data.context.context_id} />
            </div>
            <p className="mt-3 border-t border-[#eeece6] pt-3 text-[11px] leading-relaxed text-[#86868b]">
              Completion eligibility can only be granted by an accepted, human-authorised decision. Uploading a file or
              completing processing cannot produce this state.
            </p>
          </Panel>
        )}

        <VersionsPanel versions={data.versions} />
      </div>
    </div>
  );
}