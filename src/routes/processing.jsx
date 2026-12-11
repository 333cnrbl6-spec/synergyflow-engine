import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import PageHeader from "@/components/workbench/PageHeader";
import Panel from "@/components/workbench/Panel";
import JobRow from "@/components/workbench/JobRow";
import SimulatedTag from "@/components/workbench/SimulatedTag";
import EmptyState from "@/components/workbench/EmptyState";

export const Route = createFileRoute("/processing")({
  head: () => ({
    meta: [
      { title: "Processing & exceptions · SynergyFlow" },
      { name: "description", content: "Pending, processing, failed, retry-pending and escalated jobs with retained errors." },
    ],
  }),
  component: ProcessingScreen,
});

const GROUPS = [
  { key: "failed", label: "Failed", hint: "Visible, retained, recoverable. Never hidden by a later success." },
  { key: "manual_review_required", label: "Manually escalated", hint: "Automated processing did not succeed and was escalated." },
  { key: "retry_pending", label: "Retry pending", hint: "A retry has been queued but has not started." },
  { key: "processing", label: "Processing", hint: "In flight. Partial results are never presented as complete." },
  { key: "pending", label: "Pending", hint: "Queued and not yet attempted." },
  { key: "completed", label: "Completed", hint: "Derivatives exist. Completed is not verified." },
];

function ProcessingScreen() {
  const { data, loading, error, reload } = useRecords(async () => {
    const [jobs, sources] = await Promise.all([
      base44.entities.ProcessingJob.list(),
      base44.entities.EvidenceSource.list(),
    ]);
    return { jobs, sources };
  }, []);

  const jobs = data?.jobs ?? [];
  const sourceFor = (id) => (data?.sources ?? []).find((source) => source.id === id) ?? null;

  return (
    <div className="max-w-[1180px]">
      <PageHeader
        eyebrow="Screen 5"
        title="Processing & exceptions"
        description="All processing is simulated locally. No external OCR, image, transcription, scanning or AI service is contacted. Failures are first-class state, and recovery never duplicates successful derivatives."
        actions={<SimulatedTag />}
      />

      {loading && !data && (
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">Loading jobs…</p>
      )}
      {error && <p className="text-[12px] text-[#9c3b32]">{error.message}</p>}

      <div className="space-y-6">
        {GROUPS.map((group) => {
          const groupJobs = jobs
            .filter((job) => job.status === group.key)
            .sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)));

          return (
            <Panel
              key={group.key}
              label={`${group.label} · ${groupJobs.length}`}
              title={group.label}
              description={group.hint}
            >
              {groupJobs.length === 0 ? (
                <EmptyState title="None" description="No job currently has this status." />
              ) : (
                <div className="space-y-3">
                  {groupJobs.map((job) => (
                    <JobRow key={job.id} job={job} evidence={sourceFor(job.evidence_source_id)} onDone={reload} />
                  ))}
                </div>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}