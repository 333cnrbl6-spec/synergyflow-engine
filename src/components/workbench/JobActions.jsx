import { useState } from "react";
import { toast } from "sonner";
import ActionButton from "@/components/workbench/ActionButton";
import { useActingRole } from "@/components/workbench/ActingRole";
import { escalateProcessingJob, retryProcessingJob, runProcessingJob } from "@/lib/server-fns";

export default function JobActions({ job, onDone }) {
  const { identity } = useActingRole();
  const [busy, setBusy] = useState("");

  const run = async (label, call) => {
    setBusy(label);
    try {
      const result = await call();
      if (result?.ok === false) toast.error(result.message);
      else toast.success(result?.message ?? "Action recorded.");
      onDone?.();
    } catch (error) {
      toast.error(error?.message ?? "The action could not be completed.");
    } finally {
      setBusy("");
    }
  };

  const actor = { actorName: identity.name, actorRole: identity.role };

  if (job.status === "completed") {
    return <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a8a79f]">Completed — not re-run</span>;
  }

  if (job.status === "processing" || job.status === "retry_pending") {
    return (
      <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a8a79f]">
        {job.status === "processing" ? "In flight" : "Retry queued"}
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {job.status !== "manual_review_required" && (
        <ActionButton
          variant="primary"
          disabled={Boolean(busy)}
          onClick={() =>
            run("success", () => runProcessingJob({ data: { jobId: job.id, outcome: "success", ...actor } }))
          }
        >
          {busy === "success" ? "Running…" : "Run (simulated success)"}
        </ActionButton>
      )}

      {job.status !== "manual_review_required" && (
        <ActionButton
          variant="danger"
          disabled={Boolean(busy)}
          onClick={() =>
            run("failure", () => runProcessingJob({ data: { jobId: job.id, outcome: "failure", ...actor } }))
          }
        >
          {busy === "failure" ? "Running…" : "Simulate failure"}
        </ActionButton>
      )}

      {(job.status === "failed" || job.status === "manual_review_required") && (
        <ActionButton
          variant="primary"
          disabled={Boolean(busy)}
          onClick={() => run("retry", () => retryProcessingJob({ data: { jobId: job.id, ...actor } }))}
        >
          {busy === "retry" ? "Retrying…" : "Retry"}
        </ActionButton>
      )}

      {(job.status === "failed" || job.status === "pending") && (
        <ActionButton
          variant="warn"
          disabled={Boolean(busy)}
          onClick={() =>
            run("escalate", () =>
              escalateProcessingJob({
                data: {
                  jobId: job.id,
                  note: `Escalated by ${identity.name} from the processing screen.`,
                  ...actor,
                },
              }),
            )
          }
        >
          {busy === "escalate" ? "Escalating…" : "Escalate to manual review"}
        </ActionButton>
      )}
    </div>
  );
}