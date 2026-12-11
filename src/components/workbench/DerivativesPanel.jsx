import Panel from "@/components/workbench/Panel";
import Field from "@/components/workbench/Field";
import SimulatedTag from "@/components/workbench/SimulatedTag";
import EmptyState from "@/components/workbench/EmptyState";
import { fmtDateTime, humanise } from "@/lib/workbench";

export default function DerivativesPanel({ derivatives, evidence, jobs }) {
  const jobLabel = (jobId) => jobs.find((job) => job.id === jobId)?.processing_job_id ?? "—";

  return (
    <Panel
      tone="machine"
      label="Derived information — generated, not authoritative"
      title="Evidence derivatives"
      description="Machine-produced output. Every derivative points back to its source and its processing job, and none of it replaces the source."
      actions={<SimulatedTag />}
    >
      {derivatives.length === 0 ? (
        <EmptyState
          title="No derivatives"
          description="No machine output exists for this source. That is a legitimate state, not an error."
        />
      ) : (
        <div className="space-y-3">
          {derivatives.map((derivative) => (
            <article key={derivative.id} className="rounded-[3px] border border-[#e8d9b4] bg-white/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-[#17181a]">{derivative.derivative_id}</span>
                  <span className="rounded-[2px] border border-[#dcc79a] bg-[#fbf5e6] px-1.5 py-[3px] font-mono text-[9px] uppercase tracking-[0.1em] text-[#7a5a12]">
                    {humanise(derivative.derivative_type)}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a89161]">
                    from {evidence?.evidence_id} · job {jobLabel(derivative.processing_job_id)}
                  </span>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a89161]">
                  {humanise(derivative.processing_status)}
                </span>
              </div>

              <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-[2px] border border-[#efe4c9] bg-[#fffdf7] p-2.5 font-mono text-[10.5px] leading-relaxed text-[#3f3a2c]">
                {derivative.derived_content}
              </pre>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Processor" value={`${derivative.processor_name} ${derivative.processor_version}`} />
                <Field label="Processed at" value={fmtDateTime(derivative.processed_at)} />
                <Field label="Source locator" value={derivative.source_locator} />
                <Field
                  label="Confidence"
                  value={
                    derivative.confidence === null || derivative.confidence === undefined
                      ? undefined
                      : derivative.confidence
                  }
                >
                  {derivative.confidence === null || derivative.confidence === undefined ? (
                    <span className="text-[#a89161]">not reported — no calibrated value exists</span>
                  ) : (
                    derivative.confidence
                  )}
                </Field>
                <Field label="Uncertainty / limitations" value={derivative.uncertainty_or_limitations} className="sm:col-span-2" />
                <Field label="Provenance" value={derivative.provenance_notes} className="sm:col-span-2 lg:col-span-3" />
              </div>
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}