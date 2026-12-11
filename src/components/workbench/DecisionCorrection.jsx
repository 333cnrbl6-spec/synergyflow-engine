import { useState } from "react";
import { toast } from "sonner";
import ActionButton from "@/components/workbench/ActionButton";
import { useActingRole } from "@/components/workbench/ActingRole";
import { correctDecision } from "@/lib/server-fns";

const DECISIONS = ["accepted", "corrected", "rejected", "further_evidence_required", "disputed", "superseded"];

export default function DecisionCorrection({ decision, onDone }) {
  const { identity, isReviewer } = useActingRole();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(decision.decision);
  const [reason, setReason] = useState(decision.decision_reason ?? "");
  const [changeReason, setChangeReason] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (reason.trim().length < 8 || changeReason.trim().length < 8) {
      toast.error("The decision reason and the change reason each need at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      const result = await correctDecision({
        data: {
          decisionRecordId: decision.id,
          decision: value,
          decisionReason: reason.trim(),
          changeReason: changeReason.trim(),
          actorName: identity.name,
          actorRole: identity.role,
        },
      });
      if (result?.ok === false) {
        toast.error(result.message);
      } else {
        toast.success(result.message);
        setOpen(false);
        setChangeReason("");
        onDone?.();
      }
    } catch (error) {
      toast.error(error?.message ?? "The decision could not be corrected.");
    } finally {
      setBusy(false);
    }
  };

  if (!isReviewer) {
    return (
      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]">
        Only the synthetic Reviewer role may correct a decision
      </p>
    );
  }

  return (
    <div className="mt-4 border-t border-[#e0dfd9] pt-3">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#17181a] underline decoration-[#dcdbd4] underline-offset-2 hover:decoration-[#17181a]"
      >
        {open ? "Close correction" : `Correct decision ${decision.decision_id}`}
      </button>

      {open && (
        <div className="mt-2 grid gap-2 rounded-[3px] border border-[#e0dfd9] bg-[#faf9f6] p-3">
          <select
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="rounded-[3px] border border-[#e0dfd9] bg-white px-2 py-1.5 font-mono text-[11px] text-[#17181a] outline-none focus:border-[#17181a]"
          >
            {DECISIONS.map((option) => (
              <option key={option} value={option}>
                {option.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={2}
            className="rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-2 text-[12px] leading-relaxed outline-none focus:border-[#17181a]"
          />
          <input
            value={changeReason}
            onChange={(event) => setChangeReason(event.target.value)}
            placeholder="Reason for the correction (recorded in version history)"
            className="rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-1.5 text-[12px] outline-none focus:border-[#17181a]"
          />
          <ActionButton variant="primary" disabled={busy} onClick={submit}>
            {busy ? "Saving…" : "Record correction as a new decision"}
          </ActionButton>
          <p className="text-[10px] leading-snug text-[#a8a79f]">
            The current decision is retained and marked superseded. Nothing is deleted.
          </p>
        </div>
      )}
    </div>
  );
}