import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import PageHeader from "@/components/workbench/PageHeader";
import Panel from "@/components/workbench/Panel";
import ActionButton from "@/components/workbench/ActionButton";
import { useActingRole } from "@/components/workbench/ActingRole";
import { submitEvidence } from "@/lib/server-fns";
import { humanise } from "@/lib/workbench";

export const Route = createFileRoute("/submit")({
  head: () => ({
    meta: [
      { title: "Submit evidence · SynergyFlow" },
      { name: "description", content: "Create a synthetic EvidenceSource and its first simulated processing job." },
    ],
  }),
  component: SubmitEvidence,
});

const EVIDENCE_TYPES = [
  "photograph",
  "document",
  "audio",
  "video",
  "human_observation",
  "imported_record",
  "system_event",
  "other",
];
const PROCESSING_TYPES = [
  "image_analysis",
  "ocr",
  "document_extraction",
  "transcription",
  "malware_scan",
  "ai_interpretation",
];
const CLASSIFICATIONS = ["open", "internal", "restricted", "confidential"];

const INPUT =
  "w-full rounded-[3px] border border-[#e0dfd9] bg-white px-2.5 py-1.5 text-[12.5px] text-[#17181a] outline-none focus:border-[#17181a]";
const LABEL = "font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]";

function SubmitEvidence() {
  const { identity, isReviewer } = useActingRole();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "",
    evidence_type: "photograph",
    submitted_by: "",
    source_or_custody: "",
    captured_or_received_at: "",
    original_filename: "",
    mime_type: "image/jpeg",
    file_size: "",
    access_classification: "internal",
    processing_type: "image_analysis",
    context_id: "",
  });

  const { data } = useRecords(async () => {
    const contexts = await base44.entities.ContextRecord.list();
    return { contexts };
  }, []);

  const contexts = data?.contexts ?? [];
  const contextId = form.context_id || contexts[0]?.context_id || "";

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!contextId) {
      toast.error("No demonstration context is available to attach this evidence to.");
      return;
    }
    setBusy(true);
    try {
      const result = await submitEvidence({
        data: {
          title: form.title.trim(),
          evidence_type: form.evidence_type,
          original_filename: form.original_filename.trim(),
          mime_type: form.mime_type.trim(),
          file_size: Number(form.file_size || 0),
          source_or_custody: form.source_or_custody.trim() || "Not stated (synthetic)",
          captured_or_received_at: form.captured_or_received_at
            ? new Date(form.captured_or_received_at).toISOString()
            : new Date().toISOString(),
          submitted_by: form.submitted_by.trim() || identity.name,
          context_id: contextId,
          access_classification: form.access_classification,
          processing_type: form.processing_type,
          actor_name: identity.name,
          actor_role: identity.role,
        },
      });
      if (result?.ok === false) {
        toast.error(result.message);
        return;
      }
      toast.success(`${result.evidence_id} submitted. Submitted is not verified.`);
      navigate({ to: "/evidence/$evidenceId", params: { evidenceId: result.evidenceRecordId } });
    } catch (error) {
      toast.error(error?.message ?? "The evidence could not be submitted.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[900px]">
      <PageHeader
        eyebrow="Screen 1 of the lifecycle"
        title="Submit evidence"
        description="Creates an immutable EvidenceSource and a pending simulated processing job. No file is transferred: this prototype records synthetic file metadata only."
      />

      <Panel
        label="Synthetic submission"
        title="Evidence source"
        description="Submitting records what was supplied. It does not verify it and it does not make it sufficient."
      >
        {isReviewer && (
          <p className="mb-4 rounded-[3px] border border-[#e8d9b4] bg-[#fbf3e2] px-3 py-2 text-[12px] leading-relaxed text-[#8a5a12]">
            Submitting requires the synthetic Submitter role — switch it in the left rail. Reviewers assess; they do not
            submit.
          </p>
        )}

        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={LABEL}>Title</span>
            <input
              required
              value={form.title}
              onChange={set("title")}
              placeholder="Synthetic completion photograph — rear access"
              className={`mt-1 ${INPUT}`}
            />
          </label>

          <label>
            <span className={LABEL}>Evidence type</span>
            <select value={form.evidence_type} onChange={set("evidence_type")} className={`mt-1 ${INPUT}`}>
              {EVIDENCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {humanise(type)}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className={LABEL}>Demonstration context</span>
            <select value={contextId} onChange={set("context_id")} className={`mt-1 ${INPUT}`}>
              {contexts.map((context) => (
                <option key={context.id} value={context.context_id}>
                  {context.context_id} — {context.context_title}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className={LABEL}>Submitted by (synthetic)</span>
            <input
              value={form.submitted_by}
              onChange={set("submitted_by")}
              placeholder={identity.name}
              className={`mt-1 ${INPUT}`}
            />
          </label>

          <label>
            <span className={LABEL}>Captured / received at</span>
            <input
              type="datetime-local"
              value={form.captured_or_received_at}
              onChange={set("captured_or_received_at")}
              className={`mt-1 ${INPUT}`}
            />
          </label>

          <label className="sm:col-span-2">
            <span className={LABEL}>Source or custody</span>
            <input
              value={form.source_or_custody}
              onChange={set("source_or_custody")}
              placeholder="Who held the file, and how it reached the workbench"
              className={`mt-1 ${INPUT}`}
            />
          </label>

          <label>
            <span className={LABEL}>Original filename</span>
            <input
              value={form.original_filename}
              onChange={set("original_filename")}
              placeholder="synthetic_photo_01.jpg"
              className={`mt-1 ${INPUT}`}
            />
          </label>

          <label>
            <span className={LABEL}>MIME type</span>
            <input value={form.mime_type} onChange={set("mime_type")} className={`mt-1 ${INPUT}`} />
          </label>

          <label>
            <span className={LABEL}>File size (bytes, synthetic)</span>
            <input
              type="number"
              min="0"
              value={form.file_size}
              onChange={set("file_size")}
              placeholder="2418112"
              className={`mt-1 ${INPUT}`}
            />
          </label>

          <label>
            <span className={LABEL}>Access classification</span>
            <select
              value={form.access_classification}
              onChange={set("access_classification")}
              className={`mt-1 ${INPUT}`}
            >
              {CLASSIFICATIONS.map((value) => (
                <option key={value} value={value}>
                  {humanise(value)}
                </option>
              ))}
            </select>
          </label>

          <label className="sm:col-span-2">
            <span className={LABEL}>Processing type for the first job (simulated)</span>
            <select value={form.processing_type} onChange={set("processing_type")} className={`mt-1 ${INPUT}`}>
              {PROCESSING_TYPES.map((value) => (
                <option key={value} value={value}>
                  {humanise(value)}
                </option>
              ))}
            </select>
          </label>

          <div className="sm:col-span-2 mt-1 flex flex-wrap items-center gap-3">
            <ActionButton type="submit" variant="primary" disabled={busy || identity.role !== "Submitter"}>
              {busy ? "Submitting…" : "Submit evidence source"}
            </ActionButton>
            <p className="text-[11px] leading-snug text-[#86868b]">
              A pending processing job is created. Nothing is verified by submitting.
            </p>
          </div>
        </form>
      </Panel>
    </div>
  );
}