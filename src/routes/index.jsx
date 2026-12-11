import { createFileRoute, Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import LifecycleFlow from "@/components/workbench/LifecycleFlow";
import Panel from "@/components/workbench/Panel";
import StatusBadge from "@/components/workbench/StatusBadge";
import AuditList from "@/components/workbench/AuditList";
import { byNewest, processingState } from "@/lib/derive";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview · SynergyFlow Evidence & Verification Engine" },
      {
        name: "description",
        content: "Counts, lifecycle and demonstration contexts for the SF-SPINE-001 reference prototype.",
      },
    ],
  }),
  component: Overview,
});

const INVARIANTS = [
  "Submitted is not verified.",
  "Processed is not verified.",
  "Machine confidence is not authority.",
  "An uploaded file is not automatically sufficient evidence.",
  "Automated interpretation must not overwrite the original evidence.",
  "Unknown, unresolved and insufficient evidence are valid outcomes.",
  "Corrections create history rather than erase previous states.",
  "Failed processing remains visible and recoverable.",
  "Human authority must be explicit where verification is required.",
  "A signature image is not itself proof of identity or authority.",
  "No invented confidence values.",
  "Partial failure must never be presented as complete success.",
];

function Overview() {
  const { data, loading } = useRecords(async () => {
    const [sources, jobs, assessments, decisions, contexts, events] = await Promise.all([
      base44.entities.EvidenceSource.list(),
      base44.entities.ProcessingJob.list(),
      base44.entities.EvidenceAssessment.list(),
      base44.entities.EvidenceDecision.list(),
      base44.entities.ContextRecord.list(),
      base44.entities.AuditEvent.list(),
    ]);
    return { sources, jobs, assessments, decisions, contexts, events };
  }, []);

  const sources = data?.sources ?? [];
  const jobs = data?.jobs ?? [];
  const assessments = data?.assessments ?? [];
  const decisions = data?.decisions ?? [];
  const contexts = [...(data?.contexts ?? [])].sort((a, b) => String(a.context_id).localeCompare(String(b.context_id)));
  const events = byNewest(data?.events ?? [], "event_at").slice(0, 4);

  const awaitingProcessing = sources.filter(
    (source) => processingState(jobs.filter((job) => job.evidence_source_id === source.id)) === "pending",
  ).length;
  const failures = jobs.filter((job) => job.status === "failed").length;
  const awaitingReview = assessments.filter((assessment) => assessment.review_status === "pending_review").length;
  const unresolved = assessments.filter(
    (assessment) => assessment.outcome === "unresolved" && assessment.review_status !== "superseded",
  ).length;
  const furtherEvidence = decisions.filter(
    (decision) => decision.decision === "further_evidence_required" && !decision.superseded_by_decision_id,
  ).length;
  const authorised = decisions.filter(
    (decision) => decision.decision === "accepted" && !decision.superseded_by_decision_id,
  ).length;

  const counts = [
    { label: "Awaiting processing", hint: "Sources with no completed processing", value: awaitingProcessing, to: "/processing" },
    { label: "Processing failures", hint: "Failed jobs still visible and recoverable", value: failures, to: "/processing" },
    { label: "Awaiting human review", hint: "Assessments with no authorised decision", value: awaitingReview, to: "/review" },
    { label: "Unresolved assessments", hint: "A legitimate outcome, not an error", value: unresolved, to: "/review" },
    { label: "Further evidence required", hint: "Current decisions asking for more source material", value: furtherEvidence, to: "/review" },
    { label: "Authorised decisions", hint: "Current, human-authorised outcomes", value: authorised, to: "/versions" },
  ];

  return (
    <div className="max-w-[1180px]">
      <header className="mb-8">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#86868b]">
          Reference prototype · synthetic demonstration data only
        </p>
        <h1 className="mt-3 font-display text-[34px] leading-[1.05] tracking-[-0.01em] text-[#17181a] sm:text-[42px]">
          Evidence Review Workbench
        </h1>
        <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-[#55565a]">
          One shared evidence lifecycle, reused across deliberately different operational contexts. Source evidence,
          machine-derived information, contextual assessment and authorised human decisions are separate records with
          separate authors — never collapsed into one another.
        </p>
      </header>

      <Panel
        tone="neutral"
        label="Canonical lifecycle"
        title="Original Evidence → Derived Information → Assessment → Human Decision"
        className="mb-8"
      >
        <LifecycleFlow />
      </Panel>

      <section className="mb-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-[18px] text-[#17181a]">Workbench state</h2>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#a8a79f]">
            {loading ? "reading records…" : "counts from stored records"}
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {counts.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="group rounded-[3px] border border-[#e0dfd9] bg-white px-4 py-4 transition-colors hover:border-[#b3b2aa]"
            >
              <div className="flex items-baseline justify-between">
                <span className="wf-num font-mono text-[26px] leading-none tracking-tight text-[#17181a]">
                  {data ? item.value : "—"}
                </span>
                <span className="font-mono text-[10px] text-[#c8c7bf] transition-colors group-hover:text-[#17181a]">→</span>
              </div>
              <p className="mt-3 text-[12.5px] font-medium text-[#17181a]">{item.label}</p>
              <p className="mt-1 text-[11px] leading-snug text-[#86868b]">{item.hint}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <Panel
          label="Vertical-agnostic demonstration"
          title="Contexts sharing the same spine"
          description="Each context supplies its own requirement records. No vertical-specific field is added to the core evidence entities."
        >
          {contexts.length === 0 ? (
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">No demonstration contexts</p>
          ) : (
            <div className="-mx-1 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#eeece6]">
                    {["Context", "Type", "Purpose (synthetic)", "Downstream state", "Authorised by"].map((heading) => (
                      <th
                        key={heading}
                        className="px-1 pb-2 font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {contexts.map((row) => (
                    <tr key={row.id} className="border-b border-[#f2f0ea] last:border-0">
                      <td className="px-1 py-2.5 font-mono text-[11.5px] text-[#17181a]">{row.context_id}</td>
                      <td className="px-1 py-2.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#86868b]">
                        {row.context_type}
                      </td>
                      <td className="px-1 py-2.5 text-[12px] text-[#55565a]">{row.context_title}</td>
                      <td className="px-1 py-2.5">
                        <StatusBadge kind="downstream" value={row.downstream_state} />
                      </td>
                      <td className="px-1 py-2.5 font-mono text-[11px] text-[#86868b]">
                        {row.authorised_by_decision_id || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-3 border-t border-[#eeece6] pt-3 text-[11px] leading-relaxed text-[#86868b]">
            The context record is a demonstration artefact outside the shared spine. It shows only what the spine
            authorises downstream — never that an upload or a completed job counts as completion.
          </p>
        </Panel>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <Panel label="Enforced invariants" title="Governance rules implemented in this prototype">
          <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {INVARIANTS.map((rule, index) => (
              <li key={rule} className="flex gap-2 text-[11.5px] leading-snug text-[#55565a]">
                <span className="mt-[1px] font-mono text-[9px] text-[#b3b2aa]">{String(index + 1).padStart(2, "0")}</span>
                <span>{rule}</span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel
          label="Audit trail"
          title="Recent recorded events"
          actions={
            <Link
              to="/audit"
              className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2 hover:decoration-[#17181a]"
            >
              Open trail
            </Link>
          }
        >
          <AuditList events={events} />
        </Panel>
      </div>
    </div>
  );
}