import Panel from "@/components/workbench/Panel";
import Field from "@/components/workbench/Field";
import StatusBadge from "@/components/workbench/StatusBadge";
import EmptyState from "@/components/workbench/EmptyState";
import { fmtDate, humanise } from "@/lib/workbench";

export default function RequirementsPanel({ requirements }) {
  return (
    <Panel
      tone="neutral"
      label="Contextual requirements"
      title="What this evidence is assessed against"
      description="The spine provides the requirement mechanism only. No domain rule is hardcoded here; each vertical supplies its own requirement records."
    >
      {requirements.length === 0 ? (
        <EmptyState
          title="No requirement for this context"
          description="Evidence can exist without a requirement. It simply cannot be assessed against one."
        />
      ) : (
        <div className="space-y-3">
          {requirements.map((requirement) => (
            <article key={requirement.id} className="rounded-[3px] border border-[#e0dfd9] bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-[#17181a]">{requirement.requirement_id}</span>
                  <span className="text-[12px] font-medium text-[#17181a]">{requirement.requirement_name}</span>
                </div>
                <StatusBadge value={requirement.status} />
              </div>

              <p className="mt-2 text-[12px] leading-relaxed text-[#55565a]">{requirement.requirement_description}</p>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Context" value={`${humanise(requirement.context_type)} · ${requirement.context_id}`} />
                <Field
                  label="Allowed evidence types"
                  value={(requirement.allowed_evidence_types ?? []).map(humanise).join(", ") || "any"}
                />
                <Field
                  label="Human verification"
                  value={requirement.human_verification_required ? "required" : "not required"}
                />
                <Field label="Rule reference" value={requirement.rule_reference} />
                <Field label="Rule version" value={requirement.rule_version} />
                <Field label="Effective from" value={fmtDate(requirement.effective_from)} />
                <Field label="Effective until" value={requirement.effective_until || "open"} />
              </div>
            </article>
          ))}
        </div>
      )}
    </Panel>
  );
}