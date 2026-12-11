import { Link } from "@tanstack/react-router";
import StatusBadge from "@/components/workbench/StatusBadge";
import { fmtDateTime, humanise } from "@/lib/workbench";

export default function EvidenceTable({ rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[#e0dfd9]">
            {["Evidence", "Type", "Submitted by", "Received", "Context", "Processing", "Review", "Decision"].map(
              (heading) => (
                <th key={heading} className="px-2 pb-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]">
                  {heading}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-[#f2f0ea] align-top transition-colors hover:bg-[#faf9f6] last:border-0">
              <td className="px-2 py-3">
                <Link
                  to="/evidence/$evidenceId"
                  params={{ evidenceId: row.id }}
                  className="font-mono text-[11px] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2 hover:decoration-[#17181a]"
                >
                  {row.evidence_id}
                </Link>
                <p className="mt-1 max-w-[260px] text-[12px] leading-snug text-[#3f3f3c]">{row.title}</p>
              </td>
              <td className="px-2 py-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#86868b]">
                {humanise(row.evidence_type)}
              </td>
              <td className="max-w-[170px] px-2 py-3 text-[11.5px] leading-snug text-[#55565a]">{row.submitted_by}</td>
              <td className="px-2 py-3 font-mono text-[10.5px] leading-snug text-[#86868b]">
                {fmtDateTime(row.captured_or_received_at)}
              </td>
              <td className="px-2 py-3 font-mono text-[10px] leading-snug text-[#55565a]">
                {row.operational_context_id}
                <span className="block text-[9px] uppercase tracking-[0.08em] text-[#a8a79f]">
                  {humanise(row.operational_context_type)}
                </span>
              </td>
              <td className="px-2 py-3">
                <StatusBadge value={row.processing} />
              </td>
              <td className="px-2 py-3">
                <StatusBadge kind="review" value={row.review} />
              </td>
              <td className="px-2 py-3">
                {row.decision ? (
                  <StatusBadge kind="decision" value={row.decision} />
                ) : (
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#b3b2aa]">none</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}