import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import PageHeader from "@/components/workbench/PageHeader";
import Panel from "@/components/workbench/Panel";
import VersionTable from "@/components/workbench/VersionTable";
import ActionButton from "@/components/workbench/ActionButton";
import { useActingRole } from "@/components/workbench/ActingRole";
import { revertVersion } from "@/lib/server-fns";

export const Route = createFileRoute("/versions")({
  head: () => ({
    meta: [
      { title: "Version history · SynergyFlow" },
      { name: "description", content: "Every recorded version, who changed it, why, and which one is current." },
    ],
  }),
  component: VersionHistory,
});

function VersionHistory() {
  const { identity, isReviewer } = useActingRole();
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useRecords(async () => {
    const [versions, sources, decisions, assessments] = await Promise.all([
      base44.entities.EvidenceVersion.list(),
      base44.entities.EvidenceSource.list(),
      base44.entities.EvidenceDecision.list(),
      base44.entities.EvidenceAssessment.list(),
    ]);
    return { versions, sources, decisions, assessments };
  }, []);

  const recordLabel = (version) => {
    const evidence = (data?.sources ?? []).find((source) => source.id === version.evidence_source_id);
    const evidenceLabel = evidence?.evidence_id ?? "";
    if (version.record_type === "decision") {
      const decision = (data?.decisions ?? []).find((item) => item.id === version.record_id);
      return [decision?.decision_id, evidenceLabel].filter(Boolean).join(" · ");
    }
    if (version.record_type === "assessment") {
      const assessment = (data?.assessments ?? []).find((item) => item.id === version.record_id);
      return [assessment?.assessment_id, evidenceLabel].filter(Boolean).join(" · ");
    }
    return evidenceLabel;
  };

  const restore = async () => {
    if (!selected) return;
    if (reason.trim().length < 8) {
      toast.error("A restore reason of at least 8 characters is required.");
      return;
    }
    setBusy(true);
    try {
      const result = await revertVersion({
        data: {
          versionRecordId: selected.id,
          changeReason: reason.trim(),
          actorName: identity.name,
          actorRole: identity.role,
        },
      });
      if (result?.ok === false) {
        toast.error(result.message);
      } else {
        toast.success(result.message);
        setSelected(null);
        setReason("");
        reload();
      }
    } catch (error) {
      toast.error(error?.message ?? "The version could not be restored.");
    } finally {
      setBusy(false);
    }
  };

  const versions = [...(data?.versions ?? [])].sort((a, b) =>
    String(b.changed_at).localeCompare(String(a.changed_at)),
  );

  return (
    <div className="max-w-[1240px]">
      <PageHeader
        eyebrow="Screen 6"
        title="Version history"
        description="Corrections create history rather than erase previous states. Restoring an earlier version creates a new current version; nothing is deleted."
      />

      {!isReviewer && (
        <div className="mb-5 rounded-[3px] border border-[#e8d9b4] bg-[#fbf3e2] px-3 py-2 text-[12px] leading-relaxed text-[#8a5a12]">
          Restoring a prior state is available only to the synthetic Reviewer role. You are acting as {identity.role}.
        </div>
      )}

      {selected && (
        <Panel
          tone="human"
          label="Restore a prior state"
          title={`Restore ${selected.version_id} (v${selected.version_number})`}
          description="This creates a new current version whose values are taken from the selected version. The version you restore from stays in the history."
          className="mb-5"
          actions={
            <ActionButton variant="secondary" onClick={() => setSelected(null)} className="border-white/40 bg-white/10 text-white">
              Cancel
            </ActionButton>
          }
        >
          <div className="grid gap-2">
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={2}
              placeholder="Why is this state being restored? (recorded in the new version)"
              className="rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-2 text-[12px] leading-relaxed text-[#17181a] outline-none focus:border-[#17181a]"
            />
            <div>
              <ActionButton variant="primary" disabled={busy || !isReviewer} onClick={restore}>
                {busy ? "Restoring…" : "Restore as a new current version"}
              </ActionButton>
            </div>
          </div>
        </Panel>
      )}

      <Panel
        label={`${versions.length} recorded version${versions.length === 1 ? "" : "s"}`}
        title="All versions"
        description="Record, version, change, changed by, reason, timestamp and the current-version marker."
      >
        {loading && !data && (
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">Loading versions…</p>
        )}
        {error && <p className="text-[12px] text-[#9c3b32]">{error.message}</p>}
        <VersionTable
          versions={versions}
          recordLabel={recordLabel}
          onRestoreRequest={(version) => {
            setSelected(version);
            setReason("");
          }}
          busy={busy}
        />
      </Panel>
    </div>
  );
}