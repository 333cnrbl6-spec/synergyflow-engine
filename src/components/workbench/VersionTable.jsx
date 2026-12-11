import ActionButton from "@/components/workbench/ActionButton";
import { fmtDateTime, humanise } from "@/lib/workbench";

export default function VersionTable({ versions, recordLabel, onRestoreRequest, busy }) {
  if (!versions || versions.length === 0) {
    return (
      <p className="rounded-[3px] border border-dashed border-[#dcdbd4] bg-[#faf9f6] px-4 py-6 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">
        No versions recorded
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#e0dfd9]">
            {["Record", "Version", "Change", "Changed by", "Reason", "Timestamp", ""].map((heading) => (
              <th key={heading} className="px-2 pb-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {versions.map((version) => (
            <tr key={version.id} className="border-b border-[#f2f0ea] align-top last:border-0">
              <td className="px-2 py-3">
                <p className="font-mono text-[11px] text-[#17181a]">{version.version_id}</p>
                <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#a8a79f]">
                  {humanise(version.record_type)}
                </p>
                {recordLabel && (
                  <p className="mt-0.5 font-mono text-[10px] text-[#86868b]">{recordLabel(version)}</p>
                )}
              </td>
              <td className="px-2 py-3">
                <div className="flex flex-col items-start gap-1">
                  <span className="wf-num font-mono text-[11px] text-[#17181a]">v{version.version_number}</span>
                  {version.is_current ? (
                    <span className="rounded-[2px] border border-[#c2dbcd] bg-[#eaf3ee] px-1.5 py-[3px] font-mono text-[9px] uppercase leading-none tracking-[0.1em] text-[#2f6b4f]">
                      current
                    </span>
                  ) : (
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a8a79f]">prior</span>
                  )}
                </div>
              </td>
              <td className="max-w-[240px] px-2 py-3 text-[11.5px] leading-snug text-[#55565a]">
                {version.snapshot_or_change_summary}
                {version.changed_fields?.length > 0 && (
                  <p className="mt-1 font-mono text-[9.5px] text-[#a8a79f]">
                    changed: {version.changed_fields.join(", ")}
                  </p>
                )}
              </td>
              <td className="px-2 py-3 text-[11.5px] leading-snug text-[#55565a]">{version.changed_by}</td>
              <td className="max-w-[220px] px-2 py-3 text-[11.5px] leading-snug text-[#55565a]">
                {version.change_reason}
              </td>
              <td className="px-2 py-3 font-mono text-[10.5px] leading-snug text-[#86868b]">
                {fmtDateTime(version.changed_at)}
              </td>
              <td className="px-2 py-3 text-right">
                {!version.is_current && onRestoreRequest && (
                  <ActionButton disabled={busy} onClick={() => onRestoreRequest(version)}>
                    Restore
                  </ActionButton>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}