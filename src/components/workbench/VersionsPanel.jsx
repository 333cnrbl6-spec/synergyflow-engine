import Panel from "@/components/workbench/Panel";
import VersionTable from "@/components/workbench/VersionTable";
import { fmtDateTime } from "@/lib/workbench";

export default function VersionsPanel({ versions }) {
  const sorted = [...(versions ?? [])].sort((a, b) => String(b.changed_at).localeCompare(String(a.changed_at)));

  return (
    <Panel
      tone="neutral"
      label="Version history"
      title="Changes, corrections and prior states"
      description="Every correction creates a version. The prior state stays readable, is marked not current, and is never deleted."
      actions={
        sorted.length > 0 ? (
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]">
            latest {fmtDateTime(sorted[0].changed_at)}
          </span>
        ) : null
      }
    >
      <VersionTable versions={sorted} />
    </Panel>
  );
}