import { createFileRoute, Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import PageHeader from "@/components/workbench/PageHeader";
import Panel from "@/components/workbench/Panel";
import EvidenceTable from "@/components/workbench/EvidenceTable";
import EmptyState from "@/components/workbench/EmptyState";
import { currentDecision, processingState, reviewState } from "@/lib/derive";

export const Route = createFileRoute("/inbox")({
  head: () => ({
    meta: [
      { title: "Evidence inbox · SynergyFlow" },
      { name: "description", content: "All submitted evidence with separate processing, review and decision states." },
    ],
  }),
  component: Inbox,
});

function Inbox() {
  const { data, loading, error } = useRecords(async () => {
    const [sources, jobs, assessments, decisions] = await Promise.all([
      base44.entities.EvidenceSource.list(),
      base44.entities.ProcessingJob.list(),
      base44.entities.EvidenceAssessment.list(),
      base44.entities.EvidenceDecision.list(),
    ]);
    return { sources, jobs, assessments, decisions };
  }, []);

  const rows = (data?.sources ?? [])
    .map((source) => {
      const sourceJobs = (data?.jobs ?? []).filter((job) => job.evidence_source_id === source.id);
      const sourceAssessments = (data?.assessments ?? []).filter((a) => a.evidence_source_id === source.id);
      const sourceDecisions = (data?.decisions ?? []).filter((d) => d.evidence_source_id === source.id);
      const decision = currentDecision(sourceDecisions);
      return {
        ...source,
        processing: processingState(sourceJobs),
        review: reviewState(sourceAssessments),
        decision: decision?.decision ?? null,
      };
    })
    .sort((a, b) => String(b.captured_or_received_at).localeCompare(String(a.captured_or_received_at)));

  return (
    <div className="max-w-[1240px]">
      <PageHeader
        eyebrow="Screen 2"
        title="Evidence inbox"
        description="What was supplied, and where it stands. Processing status describes machine work, review status describes human review, decision status describes an authorised outcome — three different things, never merged."
        actions={
          <Link
            to="/submit"
            className="inline-flex items-center justify-center rounded-[3px] border border-[#17181a] bg-[#17181a] px-2.5 py-1.5 font-mono text-[9.5px] uppercase leading-none tracking-[0.1em] text-white transition-colors hover:bg-[#2f3035]"
          >
            Submit evidence
          </Link>
        }
      />

      <Panel
        label={`${rows.length} source record${rows.length === 1 ? "" : "s"}`}
        title="Submitted evidence"
        description="Nothing here is labelled verified because processing completed. Verification only exists as an authorised decision."
      >
        {loading && !data && <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">Loading records…</p>}
        {error && <p className="text-[12px] text-[#9c3b32]">{error.message}</p>}
        {!loading && rows.length === 0 && (
          <EmptyState title="No evidence submitted" description="Submit synthetic evidence to start the lifecycle." />
        )}
        {rows.length > 0 && <EvidenceTable rows={rows} />}
      </Panel>
    </div>
  );
}