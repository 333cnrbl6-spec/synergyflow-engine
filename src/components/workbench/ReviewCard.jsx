import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import StatusBadge from "@/components/workbench/StatusBadge";
import SimulatedTag from "@/components/workbench/SimulatedTag";
import ActionButton from "@/components/workbench/ActionButton";
import Field from "@/components/workbench/Field";
import { useActingRole } from "@/components/workbench/ActingRole";
import { correctAssessment, recordDecision } from "@/lib/server-fns";
import { fmtDateTime, humanise } from "@/lib/workbench";

const DECISION_ACTIONS = [
  { value: "accepted", label: "Accept", variant: "primary" },
  { value: "corrected", label: "Accept as corrected", variant: "secondary" },
  { value: "rejected", label: "Reject", variant: "danger" },
  { value: "further_evidence_required", label: "Request further evidence", variant: "warn" },
  { value: "disputed", label: "Mark disputed", variant: "secondary" },
];

const OUTCOMES = ["supports", "contradicts", "insufficient", "irrelevant", "unresolved", "disputed"];

export default function ReviewCard({ assessment, evidence, requirement, derivatives, onDone }) {
  const { identity, isReviewer } = useActingRole();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [correction, setCorrection] = useState({
    outcome: assessment.outcome,
    explanation: "",
    changeReason: "",
  });

  const submitDecision = async (decision) => {
    if (reason.trim().length < 8) {
      toast.error("A review reason of at least 8 characters is required for every decision.");
      return;
    }
    setBusy(decision);
    try {
      const result = await recordDecision({
        data: {
          assessmentRecordId: assessment.id,
          decision,
          reason: reason.trim(),
          actorName: identity.name,
          actorRole: identity.role,
        },
      });
      if (result?.ok === false) {
        toast.error(result.message);
      } else {
        toast.success(result.message);
        setReason("");
        onDone?.();
      }
    } catch (error) {
      toast.error(error?.message ?? "The decision could not be recorded.");
    } finally {
      setBusy("");
    }
  };

  const submitCorrection = async () => {
    if (correction.explanation.trim().length < 8 || correction.changeReason.trim().length < 8) {
      toast.error("Both the corrected explanation and the change reason need at least 8 characters.");
      return;
    }
    setBusy("correct");
    try {
      const result = await correctAssessment({
        data: {
          assessmentRecordId: assessment.id,
          outcome: correction.outcome,
          explanation: correction.explanation.trim(),
          changeReason: correction.changeReason.trim(),
          actorName: identity.name,
          actorRole: identity.role,
        },
      });
      if (result?.ok === false) {
        toast.error(result.message);
      } else {
        toast.success(result.message);
        setCorrectionOpen(false);
        onDone?.();
      }
    } catch (error) {
      toast.error(error?.message ?? "The assessment could not be corrected.");
    } finally {
      setBusy("");
    }
  };

  return (
    <article className="overflow-hidden rounded-[3px] border border-[#e0dfd9] bg-white">
      <div className="grid gap-0 lg:grid-cols-[1fr_352px]">
        <div className="border-b border-[#e0dfd9] px-4 py-4 lg:border-b-0 lg:border-r sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/evidence/$evidenceId"
              params={{ evidenceId: assessment.evidence_source_id }}
              className="font-mono text-[10.5px] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2 hover:decoration-[#17181a]"
            >
              {evidence?.evidence_id ?? "source"}
            </Link>
            <span className="font-mono text-[10px] text-[#86868b]">{assessment.assessment_id}</span>
            <StatusBadge kind="outcome" value={assessment.outcome} />
            {assessment.machine_generated ? (
              <span className="rounded-[2px] border border-[#dcc79a] bg-[#fbf5e6] px-1.5 py-[3px] font-mono text-[9px] uppercase tracking-[0.1em] text-[#7a5a12]">
                Machine-generated — not authoritative
              </span>
            ) : (
              <span className="rounded-[2px] border border-[#17181a] bg-[#17181a] px-1.5 py-[3px] font-mono text-[9px] uppercase tracking-[0.1em] text-white">
                Human assessment
              </span>
            )}
          </div>

          <h3 className="mt-2 text-[13.5px] font-medium leading-snug text-[#17181a]">{evidence?.title}</h3>

          <p className="mt-2 text-[12px] leading-relaxed text-[#55565a]">{assessment.explanation}</p>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field
              label="Assessed against"
              value={
                requirement
                  ? `${requirement.requirement_id} v${requirement.rule_version} — ${requirement.requirement_name}`
                  : "no requirement linked"
              }
            />
            <Field label="Context" value={`${humanise(assessment.context_type)} · ${assessment.context_id}`} />
            <Field label="Assessed by" value={assessment.assessed_by} />
            <Field label="Assessed at" value={fmtDateTime(assessment.assessed_at)} />
            <Field label="Confidence / uncertainty" value={assessment.confidence_or_uncertainty} className="sm:col-span-2" />
          </div>

          <div className="mt-3 rounded-[3px] border border-dashed border-[#e8d9b4] bg-[#fdfaf1] px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#7a5a12]">
                Derivatives available to the reviewer
              </p>
              <SimulatedTag short />
            </div>
            {derivatives.length === 0 ? (
              <p className="mt-1.5 text-[11.5px] text-[#7a6b4a]">
                No derivative exists. The reviewer is judging the source alone, which is a valid and visible state.
              </p>
            ) : (
              <ul className="mt-1.5 space-y-1">
                {derivatives.map((derivative) => (
                  <li key={derivative.id} className="flex flex-wrap items-baseline gap-2">
                    <span className="font-mono text-[10px] text-[#7a5a12]">{derivative.derivative_id}</span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#a89161]">
                      {humanise(derivative.derivative_type)}
                    </span>
                    <span className="text-[11px] leading-snug text-[#7a6b4a]">
                      {String(derivative.derived_content).split("\n")[0].slice(0, 110)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="bg-[#faf9f6] px-4 py-4 sm:px-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#86868b]">Authorised review</p>

          {!isReviewer && (
            <p className="mt-2 rounded-[2px] border border-[#e8d9b4] bg-[#fbf3e2] px-2 py-1.5 text-[11px] leading-snug text-[#8a5a12]">
              Only the synthetic Reviewer role can record a decision. Switch role in the left rail.
            </p>
          )}

          <label className="mt-3 block font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]">
            Review reason (required)
          </label>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            placeholder="Why this outcome is justified, and what was compared."
            className="mt-1 w-full rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-2 text-[12px] leading-relaxed text-[#17181a] outline-none focus:border-[#17181a]"
          />

          <div className="mt-2 grid gap-1.5">
            {DECISION_ACTIONS.map((action) => (
              <ActionButton
                key={action.value}
                variant={action.variant}
                disabled={!isReviewer || Boolean(busy)}
                onClick={() => submitDecision(action.value)}
              >
                {busy === action.value ? "Recording…" : action.label}
              </ActionButton>
            ))}
          </div>

          <p className="mt-2 text-[10px] leading-snug text-[#a8a79f]">
            Recorded as {identity.name} · {identity.role} · timestamped. The assessment is not overwritten.
          </p>

          <div className="mt-3 border-t border-[#e8e6df] pt-3">
            <button
              type="button"
              onClick={() => setCorrectionOpen((open) => !open)}
              className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2 hover:decoration-[#17181a]"
            >
              {correctionOpen ? "Close assessment correction" : "Correct this assessment instead"}
            </button>

            {correctionOpen && (
              <div className="mt-2 space-y-2">
                <select
                  value={correction.outcome}
                  onChange={(event) => setCorrection((c) => ({ ...c, outcome: event.target.value }))}
                  className="w-full rounded-[3px] border border-[#e0dfd9] bg-white px-2 py-1.5 font-mono text-[11px] text-[#17181a] outline-none focus:border-[#17181a]"
                >
                  {OUTCOMES.map((outcome) => (
                    <option key={outcome} value={outcome}>
                      {humanise(outcome)}
                    </option>
                  ))}
                </select>
                <textarea
                  value={correction.explanation}
                  onChange={(event) => setCorrection((c) => ({ ...c, explanation: event.target.value }))}
                  rows={3}
                  placeholder="Corrected explanation"
                  className="w-full rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-2 text-[12px] leading-relaxed outline-none focus:border-[#17181a]"
                />
                <input
                  value={correction.changeReason}
                  onChange={(event) => setCorrection((c) => ({ ...c, changeReason: event.target.value }))}
                  placeholder="Reason for the correction (recorded in version history)"
                  className="w-full rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-1.5 text-[12px] outline-none focus:border-[#17181a]"
                />
                <ActionButton
                  variant="secondary"
                  disabled={!isReviewer || Boolean(busy)}
                  onClick={submitCorrection}
                  className="w-full"
                >
                  {busy === "correct" ? "Saving…" : "Save correction as a new version"}
                </ActionButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}