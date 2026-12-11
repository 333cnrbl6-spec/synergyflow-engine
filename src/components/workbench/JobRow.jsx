import Field from "@/components/workbench/Field";
import StatusBadge from "@/components/workbench/StatusBadge";
import JobActions from "@/components/workbench/JobActions";
import { fmtDateTime, humanise } from "@/lib/workbench";

export default function JobRow({ job, evidence, onDone }) {
  return (
    <div className="rounded-[3px] border border-[#e0dfd9] bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-[#17181a]">{job.processing_job_id}</span>
          <StatusBadge value={job.status} />
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a8a79f]">
            {humanise(job.processing_type)}
          </span>
        </div>
        <JobActions job={job} onDone={onDone} />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Processor" value={`${job.processor_name} ${job.processor_version}`} />
        <Field label="Attempts" value={job.attempt_count ?? 0} />
        <Field label="Started" value={fmtDateTime(job.started_at)} />
        <Field label="Completed" value={fmtDateTime(job.completed_at)} />
        {evidence && <Field label="Evidence" value={`${evidence.evidence_id} — ${evidence.title}`} />}
        <Field label="Next retry" value={job.next_retry_at ? fmtDateTime(job.next_retry_at) : "—"} />
      </div>

      {job.last_error && (
        <div className="mt-3 rounded-[2px] border border-[#eccac5] bg-[#fbeeec] px-3 py-2">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#9c3b32]">
            Last error — retained for history
          </p>
          <p className="mt-1 text-[11.5px] leading-snug text-[#7d3a33]">{job.last_error}</p>
        </div>
      )}

      {job.processing_notes && (
        <p className="mt-2 whitespace-pre-line text-[11px] leading-snug text-[#86868b]">{job.processing_notes}</p>
      )}
    </div>
  );
}