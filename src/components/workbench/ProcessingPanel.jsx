import Panel from "@/components/workbench/Panel";
import SimulatedTag from "@/components/workbench/SimulatedTag";
import JobRow from "@/components/workbench/JobRow";
import EmptyState from "@/components/workbench/EmptyState";

export default function ProcessingPanel({ jobs, evidence, onDone }) {
  return (
    <Panel
      tone="neutral"
      label="Processing — simulated"
      title="Processing jobs, attempts and failures"
      description="Every attempt is recorded. A failed attempt stays visible after a later retry succeeds."
      actions={<SimulatedTag short />}
    >
      {jobs.length === 0 ? (
        <EmptyState title="No processing job recorded" description="Nothing has been processed for this source." />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <JobRow key={job.id} job={job} evidence={evidence} onDone={onDone} />
          ))}
        </div>
      )}
    </Panel>
  );
}