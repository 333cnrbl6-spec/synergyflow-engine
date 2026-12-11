import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const EVIDENCE_TYPES = [
  "document",
  "photograph",
  "video",
  "audio",
  "human_observation",
  "imported_record",
  "system_event",
  "other",
];
const PROCESSING_TYPES = [
  "ocr",
  "image_analysis",
  "transcription",
  "malware_scan",
  "document_extraction",
  "ai_interpretation",
];
const ROLES = ["Submitter", "Reviewer", "Administrator"];
const OUTCOMES = ["supports", "contradicts", "insufficient", "irrelevant", "unresolved", "disputed"];
const DECISIONS = ["accepted", "corrected", "rejected", "further_evidence_required", "disputed", "superseded"];

const FAILURE_MESSAGE =
  "Simulated processor returned no usable output (SIMULATED — no external service was contacted). Retry, or escalate to manual review.";

const LIMITATION_NOTE =
  "No calibrated confidence is produced by this simulated processor. The outcome is a stated limitation, not a score.";

const nowIso = () => new Date().toISOString();

async function nextId(db, entityName, prefix) {
  const count = await db.entities[entityName].count({});
  return `${prefix}-${String(count + 1).padStart(4, "0")}`;
}

async function recordEvent(
  db,
  {
    actor_name,
    actor_kind,
    actor_role = "",
    event_type,
    related_record_type = "",
    related_record_id = "",
    evidence_source_id = "",
    summary,
  },
) {
  return db.entities.AuditEvent.create({
    event_at: nowIso(),
    actor_name,
    actor_kind,
    actor_role,
    event_type,
    related_record_type,
    related_record_id,
    evidence_source_id,
    summary,
  });
}

function derivativeTemplates(processingType, evidence) {
  const common = { evidence_source_id: evidence.id, processing_status: "complete" };

  switch (processingType) {
    case "image_analysis":
      return [
        {
          ...common,
          derivative_type: "EXIF_metadata",
          derived_content: JSON.stringify(
            {
              embedded_capture_timestamp: null,
              gps_block_present: false,
              device: "not reported by simulated reader",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: "Absence of an embedded timestamp is reported as absent, not inferred.",
          source_locator: "file header",
          provenance_notes: "SIMULATED metadata read. No external service was contacted.",
        },
        {
          ...common,
          derivative_type: "thumbnail",
          derived_content: "Simulated thumbnail reference (480x360). No image transformation was performed.",
          uncertainty_or_limitations: "Placeholder record only; the original source is unchanged.",
          source_locator: "whole frame",
          provenance_notes: "SIMULATED.",
        },
        {
          ...common,
          derivative_type: "machine_interpretation",
          derived_content: JSON.stringify(
            {
              summary: "Simulated analyser described the subject as visible with the lower region partially occluded.",
              signal_quality: "moderate",
              limitations: ["partial occlusion", "no embedded capture timestamp", "no location block"],
              suggested_contextual_outcome: "insufficient",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: "Advisory description produced by the simulated analyser. Not an identification or verification.",
          source_locator: "whole frame",
          provenance_notes: "SIMULATED processing output — not external AI analysis.",
        },
      ];
    case "ocr":
      return [
        {
          ...common,
          derivative_type: "OCR_text",
          derived_content:
            "SIMULATED OCR TEXT\n(reconstructed by the simulated reader; no real text extraction was performed)\n\nDocument reference: [candidate] 8812\nDate: [candidate] 11/12/2026\nSignature block: present\nPrinted name: not legible",
          uncertainty_or_limitations: "Character-level accuracy is not reported by this simulated reader.",
          source_locator: "page 1",
          provenance_notes: "SIMULATED OCR.",
        },
        {
          ...common,
          derivative_type: "extracted_entity",
          derived_content: JSON.stringify(
            {
              entities: [
                { type: "signature_present", value: true },
                { type: "printed_name", value: null },
              ],
              note: "A signature image is not proof of identity or authority.",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: "Entity extraction is advisory and does not establish authenticity.",
          source_locator: "page 1, signature block",
          provenance_notes: "SIMULATED extraction.",
        },
        {
          ...common,
          derivative_type: "machine_interpretation",
          derived_content: JSON.stringify(
            {
              summary: "Document text read; the signatory cannot be established from the signature block.",
              signal_quality: "moderate",
              limitations: ["signature image does not establish identity or authority", "printed name not legible"],
              suggested_contextual_outcome: "unresolved",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: LIMITATION_NOTE,
          source_locator: "page 1",
          provenance_notes: "SIMULATED processing output — not external AI analysis.",
        },
      ];
    case "document_extraction":
      return [
        {
          ...common,
          derivative_type: "OCR_text",
          derived_content:
            "SIMULATED OCR TEXT\n(reconstructed by the simulated reader; no real text extraction was performed)\n\nNorthfield Supplies Ltd\nDocument date: 04/03/2026\nTotal: 1,284.00 GBP\nReference: NS-3120",
          uncertainty_or_limitations: "Character-level accuracy is not reported by this simulated reader.",
          source_locator: "page 1",
          provenance_notes: "SIMULATED OCR.",
        },
        {
          ...common,
          derivative_type: "extracted_fact",
          derived_content: JSON.stringify(
            {
              facts: [
                { label: "document_date", value: "2026-03-04", locator: "page 1, header" },
                { label: "total", value: "1284.00 GBP", locator: "page 1, summary" },
              ],
            },
            null,
            2,
          ),
          uncertainty_or_limitations: "Candidate values only. Extraction does not establish authenticity.",
          source_locator: "page 1",
          provenance_notes: "SIMULATED extraction.",
        },
        {
          ...common,
          derivative_type: "extracted_entity",
          derived_content: JSON.stringify(
            { entities: [{ type: "supplier_name", value: "Northfield Supplies Ltd (as printed)" }] },
            null,
            2,
          ),
          uncertainty_or_limitations: "Name is transcribed as printed; not verified against any register.",
          source_locator: "page 1, header",
          provenance_notes: "SIMULATED extraction.",
        },
        {
          ...common,
          derivative_type: "machine_interpretation",
          derived_content: JSON.stringify(
            {
              summary: "Candidate document date and supplier name extracted consistently from page 1.",
              signal_quality: "moderate",
              limitations: ["extraction does not establish authenticity", "no page-level checksum verification"],
              suggested_contextual_outcome: "supports",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: LIMITATION_NOTE,
          source_locator: "page 1",
          provenance_notes: "SIMULATED processing output — not external AI analysis.",
        },
      ];
    case "transcription":
      return [
        {
          ...common,
          derivative_type: "transcription",
          derived_content:
            "SIMULATED TRANSCRIPT\n(reconstructed by the simulated transcriber; no audio was analysed)\n\n\"...handover is done at the rear access, keys are back in the box, the ramp edge is finished...\"",
          uncertainty_or_limitations: "Speaker identity is not established. Transcript is approximate.",
          source_locator: "00:00–00:38",
          provenance_notes: "SIMULATED transcription.",
        },
        {
          ...common,
          derivative_type: "extracted_fact",
          derived_content: JSON.stringify(
            {
              facts: [
                { label: "handover_completed", value: "stated in audio", locator: "00:12" },
                { label: "keys_returned", value: "stated in audio", locator: "00:19" },
              ],
            },
            null,
            2,
          ),
          uncertainty_or_limitations: "Claims are reported, not verified. A voice note is not completion evidence.",
          source_locator: "00:12–00:19",
          provenance_notes: "SIMULATED extraction.",
        },
        {
          ...common,
          derivative_type: "machine_interpretation",
          derived_content: JSON.stringify(
            {
              summary: "Speaker asserts completion; no supporting artefact is present in the audio.",
              signal_quality: "low",
              limitations: ["speaker identity not established", "assertion is not evidence of completion"],
              suggested_contextual_outcome: "unresolved",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: LIMITATION_NOTE,
          source_locator: "whole recording",
          provenance_notes: "SIMULATED processing output — not external AI analysis.",
        },
      ];
    case "malware_scan":
      return [
        {
          ...common,
          derivative_type: "anomaly_finding",
          derived_content: JSON.stringify(
            {
              scan_result: "no_threat_indicators",
              scanned_bytes: evidence.file_size ?? 0,
              note: "A clean scan result says nothing about whether the content evidences the requirement.",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: "Signature-based scan only. Clean does not mean safe, sufficient or authentic.",
          source_locator: "whole file",
          provenance_notes: "SIMULATED scan. No external scanning service was contacted.",
        },
      ];
    case "ai_interpretation":
    default:
      return [
        {
          ...common,
          derivative_type: "machine_interpretation",
          derived_content: JSON.stringify(
            {
              summary: "Simulated interpretation produced a description of the supplied content only.",
              signal_quality: "low",
              limitations: ["interpretation is advisory", "no calibrated confidence available"],
              suggested_contextual_outcome: "unresolved",
            },
            null,
            2,
          ),
          uncertainty_or_limitations: LIMITATION_NOTE,
          source_locator: "whole record",
          provenance_notes: "SIMULATED processing output — not external AI analysis.",
        },
      ];
  }
}

async function buildMachineAssessment(db, { evidence, job, derivatives }) {
  const requirements = await db.entities.EvidenceRequirement.filter({
    context_id: evidence.operational_context_id,
    status: "active",
  });
  const requirement = requirements[0] ?? null;
  const allowed = requirement?.allowed_evidence_types ?? [];
  const typeAllowed = allowed.length === 0 || allowed.includes(evidence.evidence_type);

  const interpretation = derivatives.find((d) => d.derivative_type === "machine_interpretation");
  let suggested = "unresolved";
  let limitations = [];
  if (interpretation) {
    try {
      const parsed = JSON.parse(interpretation.derived_content);
      suggested = parsed.suggested_contextual_outcome ?? "unresolved";
      limitations = Array.isArray(parsed.limitations) ? parsed.limitations : [];
    } catch {
      suggested = "unresolved";
    }
  }

  const outcome = typeAllowed ? suggested : "irrelevant";
  const explanation = typeAllowed
    ? `Simulated processing produced ${derivatives.length} derivative record(s). ${
        limitations.length ? `Reported limitations: ${limitations.join("; ")}.` : "No limitations were reported."
      } The original source is unchanged and this assessment carries no authority.`
    : `Evidence type "${evidence.evidence_type}" is not among the types permitted by ${
        requirement?.requirement_id ?? "the applicable requirement"
      }. The source is retained; it is simply not the evidence this requirement asks for.`;

  const assessment_id = await nextId(db, "EvidenceAssessment", "AS");
  const created = await db.entities.EvidenceAssessment.create({
    assessment_id,
    evidence_source_id: evidence.id,
    evidence_requirement_id: requirement?.id ?? "",
    context_type: evidence.operational_context_type,
    context_id: evidence.operational_context_id,
    outcome,
    explanation,
    confidence_or_uncertainty: LIMITATION_NOTE,
    assessed_by: `System / process (${job.processor_name} ${job.processor_version})`,
    assessed_at: nowIso(),
    machine_generated: true,
    review_status: "pending_review",
    supersedes_assessment_id: "",
  });

  await recordEvent(db, {
    actor_name: `${job.processor_name} ${job.processor_version}`,
    actor_kind: "system",
    event_type: "assessment_created",
    related_record_type: "EvidenceAssessment",
    related_record_id: assessment_id,
    evidence_source_id: evidence.id,
    summary: `Machine-generated assessment ${assessment_id} recorded against ${
      requirement?.requirement_id ?? "no requirement"
    } with outcome "${outcome}". A machine assessment cannot authorise anything.`,
  });

  await db.entities.EvidenceSource.update(evidence.id, { current_status: "under_review" });
  return created;
}

async function completeJob(db, job, evidence, actorName, actorRole) {
  const existing = await db.entities.EvidenceDerivative.filter({ processing_job_id: job.id });
  let derivatives = existing;

  if (existing.length === 0) {
    const templates = derivativeTemplates(job.processing_type, evidence);
    const baseCount = await db.entities.EvidenceDerivative.count({});
    derivatives = await db.entities.EvidenceDerivative.bulkCreate(
      templates.map((t, index) => ({
        ...t,
        derivative_id: `DV-${String(baseCount + index + 1).padStart(4, "0")}`,
        processing_job_id: job.id,
        evidence_source_id: evidence.id,
        processor_name: job.processor_name,
        processor_version: job.processor_version,
        processed_at: nowIso(),
      })),
    );
    for (const derivative of derivatives) {
      await recordEvent(db, {
        actor_name: `${job.processor_name} ${job.processor_version}`,
        actor_kind: "system",
        event_type: "derivative_created",
        related_record_type: "EvidenceDerivative",
        related_record_id: derivative.derivative_id,
        evidence_source_id: evidence.id,
        summary: `${derivative.derivative_type} derivative ${derivative.derivative_id} produced from ${evidence.evidence_id} by job ${job.processing_job_id}. The source is unchanged.`,
      });
    }
  }

  await db.entities.ProcessingJob.update(job.id, {
    status: "completed",
    completed_at: nowIso(),
    next_retry_at: "",
    manual_review_required: false,
  });
  await db.entities.EvidenceSource.update(evidence.id, { current_status: "processed" });

  await recordEvent(db, {
    actor_name: `${job.processor_name} ${job.processor_version}`,
    actor_kind: "system",
    event_type: "processing_completed",
    related_record_type: "ProcessingJob",
    related_record_id: job.processing_job_id,
    evidence_source_id: evidence.id,
    summary: existing.length
      ? `Job ${job.processing_job_id} completed with existing derivatives retained (no duplicates created).`
      : `Job ${job.processing_job_id} completed on attempt ${job.attempt_count}. Processing is not verification.`,
  });

  await buildMachineAssessment(db, { evidence, job, derivatives });

  return {
    ok: true,
    status: "completed",
    message: existing.length
      ? "Job completed. Existing derivatives were retained, so no duplicates were created."
      : "Simulated processing completed. Derivatives and a machine-generated assessment were recorded.",
  };
}

export const submitEvidence = createServerFn({ method: "POST" })
  .validator(
    z.object({
      title: z.string().min(3).max(160),
      evidence_type: z.enum(EVIDENCE_TYPES),
      original_filename: z.string().max(160),
      mime_type: z.string().max(120),
      file_size: z.coerce.number().min(0).max(100000000),
      source_or_custody: z.string().min(3).max(240),
      captured_or_received_at: z.string().min(4).max(40),
      submitted_by: z.string().min(2).max(120),
      context_id: z.string().min(2).max(40),
      access_classification: z.enum(["open", "internal", "restricted", "confidential"]),
      processing_type: z.enum(PROCESSING_TYPES),
      actor_name: z.string().min(2).max(120),
      actor_role: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    if (data.actor_role !== "Submitter") {
      return { ok: false, message: "Only the Submitter role may submit evidence in this demonstration." };
    }
    const db = context.getBase44().asServiceRole;

    const contexts = await db.entities.ContextRecord.filter({ context_id: data.context_id });
    const target = contexts[0];
    if (!target) return { ok: false, message: "Unknown demonstration context." };

    const evidence_id = await nextId(db, "EvidenceSource", "EV");
    const source = await db.entities.EvidenceSource.create({
      evidence_id,
      title: data.title,
      evidence_type: data.evidence_type,
      original_filename: data.original_filename,
      mime_type: data.mime_type,
      file_size: data.file_size,
      file_reference: `synthetic://store/${data.original_filename || evidence_id}`,
      content_checksum: `sha256:demo-${Math.random().toString(16).slice(2, 12)}`,
      source_or_custody: data.source_or_custody,
      captured_or_received_at: data.captured_or_received_at,
      submitted_by: data.submitted_by,
      operational_context_type: target.context_type,
      operational_context_id: target.context_id,
      access_classification: data.access_classification,
      retention_state: "active",
      current_status: "submitted",
      created_at: nowIso(),
    });

    const job = await db.entities.ProcessingJob.create({
      processing_job_id: await nextId(db, "ProcessingJob", "PJ"),
      evidence_source_id: source.id,
      processing_type: data.processing_type,
      processor_name: `Spine Simulated ${data.processing_type.replace(/_/g, " ")} processor`,
      processor_version: "0.1-sim",
      status: "pending",
      attempt_count: 0,
      started_at: "",
      completed_at: "",
      last_error: "",
      next_retry_at: "",
      manual_review_required: false,
      processing_notes: "SIMULATED processor. No external service is contacted.",
    });

    await recordEvent(db, {
      actor_name: data.actor_name,
      actor_kind: "human",
      actor_role: data.actor_role,
      event_type: "evidence_submitted",
      related_record_type: "EvidenceSource",
      related_record_id: evidence_id,
      evidence_source_id: source.id,
      summary: `${evidence_id} submitted for ${target.context_id} by ${data.actor_name}. Submitted is not verified.`,
    });

    if (target.downstream_state === "blocked") {
      await db.entities.ContextRecord.update(target.id, { downstream_state: "awaiting_review" });
    }

    return { ok: true, evidence_id, evidenceRecordId: source.id, jobId: job.id };
  });

export const runProcessingJob = createServerFn({ method: "POST" })
  .validator(
    z.object({
      jobId: z.string().min(1).max(64),
      outcome: z.enum(["success", "failure"]),
      actorName: z.string().min(2).max(120),
      actorRole: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = context.getBase44().asServiceRole;
    const job = await db.entities.ProcessingJob.get(data.jobId);
    if (!job) return { ok: false, message: "Processing job not found." };
    if (job.status === "completed") {
      return {
        ok: false,
        message: "This job already completed. Completed jobs are not re-run, so successful derivatives are never duplicated.",
      };
    }
    if (job.status === "processing") return { ok: false, message: "This job is already processing." };

    const evidence = await db.entities.EvidenceSource.get(job.evidence_source_id);
    if (!evidence) return { ok: false, message: "The source evidence record is missing." };

    const attempt = (job.attempt_count ?? 0) + 1;
    await db.entities.ProcessingJob.update(job.id, {
      status: "processing",
      attempt_count: attempt,
      started_at: nowIso(),
      manual_review_required: false,
    });
    await db.entities.EvidenceSource.update(evidence.id, { current_status: "processing" });
    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "processing_started",
      related_record_type: "ProcessingJob",
      related_record_id: job.processing_job_id,
      evidence_source_id: evidence.id,
      summary: `Simulated ${job.processing_type} attempt ${attempt} started on ${evidence.evidence_id} (${job.processor_name}).`,
    });

    if (data.outcome === "failure") {
      await db.entities.ProcessingJob.update(job.id, {
        status: "failed",
        completed_at: "",
        last_error: FAILURE_MESSAGE,
        next_retry_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      });
      await db.entities.EvidenceSource.update(evidence.id, { current_status: "submitted" });
      await recordEvent(db, {
        actor_name: `${job.processor_name} ${job.processor_version}`,
        actor_kind: "system",
        event_type: "processing_failed",
        related_record_type: "ProcessingJob",
        related_record_id: job.processing_job_id,
        evidence_source_id: evidence.id,
        summary: `Attempt ${attempt} failed on ${job.processing_job_id}. Failure retained; the job can be retried or escalated.`,
      });
      return {
        ok: true,
        status: "failed",
        message: "Simulated processing failed. The failure is retained and the job can be retried or escalated.",
      };
    }

    return completeJob(db, { ...job, attempt_count: attempt }, evidence, data.actorName, data.actorRole);
  });

export const retryProcessingJob = createServerFn({ method: "POST" })
  .validator(
    z.object({
      jobId: z.string().min(1).max(64),
      actorName: z.string().min(2).max(120),
      actorRole: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = context.getBase44().asServiceRole;
    const job = await db.entities.ProcessingJob.get(data.jobId);
    if (!job) return { ok: false, message: "Processing job not found." };
    if (!["failed", "manual_review_required", "retry_pending"].includes(job.status)) {
      return { ok: false, message: "Only a failed or escalated job can be retried." };
    }

    const evidence = await db.entities.EvidenceSource.get(job.evidence_source_id);
    const attempt = (job.attempt_count ?? 0) + 1;

    await db.entities.ProcessingJob.update(job.id, {
      status: "retry_pending",
      next_retry_at: nowIso(),
      manual_review_required: false,
    });
    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "retry_initiated",
      related_record_type: "ProcessingJob",
      related_record_id: job.processing_job_id,
      evidence_source_id: evidence.id,
      summary: `Retry of ${job.processing_job_id} queued by ${data.actorName}. Previous failure retained in history.`,
    });

    await db.entities.ProcessingJob.update(job.id, {
      status: "processing",
      attempt_count: attempt,
      started_at: nowIso(),
    });
    await db.entities.EvidenceSource.update(evidence.id, { current_status: "processing" });
    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "processing_started",
      related_record_type: "ProcessingJob",
      related_record_id: job.processing_job_id,
      evidence_source_id: evidence.id,
      summary: `Retry attempt ${attempt} started on ${evidence.evidence_id}.`,
    });

    return completeJob(db, { ...job, attempt_count: attempt }, evidence, data.actorName, data.actorRole);
  });

export const escalateProcessingJob = createServerFn({ method: "POST" })
  .validator(
    z.object({
      jobId: z.string().min(1).max(64),
      note: z.string().max(300),
      actorName: z.string().min(2).max(120),
      actorRole: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = context.getBase44().asServiceRole;
    const job = await db.entities.ProcessingJob.get(data.jobId);
    if (!job) return { ok: false, message: "Processing job not found." };

    const notes = [job.processing_notes, `Escalated to manual review: ${data.note || "no note supplied"}`]
      .filter(Boolean)
      .join("\n");

    await db.entities.ProcessingJob.update(job.id, {
      status: "manual_review_required",
      manual_review_required: true,
      processing_notes: notes,
    });

    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "manual_review_escalated",
      related_record_type: "ProcessingJob",
      related_record_id: job.processing_job_id,
      evidence_source_id: job.evidence_source_id,
      summary: `${job.processing_job_id} escalated to manual review by ${data.actorName}. Automated processing did not succeed and is not presented as complete.`,
    });

    return { ok: true, message: "Job escalated to manual review. The failure history remains visible." };
  });

async function applyDownstream(db, { evidence, decision, actorName }) {
  const contexts = await db.entities.ContextRecord.filter({ context_id: evidence.operational_context_id });
  const target = contexts[0];
  if (!target) return null;

  const stateByDecision = {
    accepted: "completion_authorised",
    rejected: "blocked",
    disputed: "blocked",
    further_evidence_required: "awaiting_evidence",
    corrected: "awaiting_review",
    superseded: "awaiting_review",
  };
  const downstream_state = stateByDecision[decision.decision] ?? "awaiting_review";
  const authorised = decision.decision === "accepted" ? decision.decision_id : "";

  await db.entities.ContextRecord.update(target.id, {
    downstream_state,
    authorised_by_decision_id: authorised,
  });

  if (decision.decision === "accepted") {
    await recordEvent(db, {
      actor_name: actorName,
      actor_kind: "human",
      event_type: "downstream_authorised",
      related_record_type: "ContextRecord",
      related_record_id: target.context_id,
      evidence_source_id: evidence.id,
      summary: `${target.context_id} moved to completion_authorised by accepted decision ${decision.decision_id}. Neither upload nor successful processing could produce this state.`,
    });
  }
  return target;
}

async function createVersionRecord(
  db,
  {
    record_type,
    record_id,
    evidence_source_id,
    changed_fields = [],
    previous_values = "",
    new_values = "",
    changed_by,
    change_reason,
    summary,
  },
) {
  const existing = await db.entities.EvidenceVersion.filter({ evidence_source_id });
  const current = existing.find((v) => v.is_current);
  if (current) await db.entities.EvidenceVersion.update(current.id, { is_current: false });

  const created = await db.entities.EvidenceVersion.create({
    version_id: await nextId(db, "EvidenceVersion", "VER"),
    record_type,
    record_id,
    evidence_source_id,
    version_number: existing.length + 1,
    snapshot_or_change_summary: summary,
    changed_fields,
    previous_values,
    new_values,
    changed_by,
    changed_at: nowIso(),
    change_reason,
    is_current: true,
    supersedes_version_id: current?.version_id ?? "",
  });

  await recordEvent(db, {
    actor_name: changed_by,
    actor_kind: "human",
    event_type: "version_created",
    related_record_type: "EvidenceVersion",
    related_record_id: created.version_id,
    evidence_source_id,
    summary: `Version ${created.version_number} recorded for ${record_type}. ${
      current ? `Previous version ${current.version_id} retained and marked not current.` : "First recorded version."
    }`,
  });

  return created;
}

export const recordDecision = createServerFn({ method: "POST" })
  .validator(
    z.object({
      assessmentRecordId: z.string().min(1).max(64),
      decision: z.enum(DECISIONS),
      reason: z.string().min(8).max(600),
      actorName: z.string().min(2).max(120),
      actorRole: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    if (data.actorRole !== "Reviewer") {
      return { ok: false, message: "Only the Reviewer role may record an authorised decision." };
    }
    const db = context.getBase44().asServiceRole;
    const assessment = await db.entities.EvidenceAssessment.get(data.assessmentRecordId);
    if (!assessment) return { ok: false, message: "Assessment not found." };
    const evidence = await db.entities.EvidenceSource.get(assessment.evidence_source_id);
    if (!evidence) return { ok: false, message: "Source evidence not found." };

    const requirement = assessment.evidence_requirement_id
      ? await db.entities.EvidenceRequirement.get(assessment.evidence_requirement_id).catch(() => null)
      : null;

    const decision_id = await nextId(db, "EvidenceDecision", "DEC");
    const decision = await db.entities.EvidenceDecision.create({
      decision_id,
      assessment_id: assessment.id,
      decision: data.decision,
      decision_reason: data.reason,
      decision_maker: data.actorName,
      decision_maker_role: data.actorRole,
      decision_timestamp: nowIso(),
      evidence_source_id: evidence.id,
      evidence_version_reference: `${evidence.evidence_id} · source unmodified · checksum ${evidence.content_checksum}`,
      requirement_reference: requirement?.requirement_id ?? "",
      requirement_version: requirement?.rule_version ?? "",
      superseded_by_decision_id: "",
    });

    await db.entities.EvidenceAssessment.update(assessment.id, { review_status: "reviewed" });
    await db.entities.EvidenceSource.update(evidence.id, { current_status: "decided" });

    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "review_performed",
      related_record_type: "EvidenceAssessment",
      related_record_id: assessment.assessment_id,
      evidence_source_id: evidence.id,
      summary: `Human review of ${assessment.assessment_id} completed by ${data.actorName} (${data.actorRole}).`,
    });

    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "decision_created",
      related_record_type: "EvidenceDecision",
      related_record_id: decision_id,
      evidence_source_id: evidence.id,
      summary: `Decision ${decision_id} "${data.decision}" recorded for ${evidence.evidence_id} against ${
        requirement?.requirement_id ?? "no requirement"
      } v${requirement?.rule_version ?? "—"}. Reason required and recorded.`,
    });

    await createVersionRecord(db, {
      record_type: "decision",
      record_id: decision.id,
      evidence_source_id: evidence.id,
      changed_fields: [],
      previous_values: "",
      new_values: JSON.stringify({ decision: data.decision, decision_reason: data.reason }, null, 2),
      changed_by: data.actorName,
      change_reason: "Authorised decision recorded following human review.",
      summary: `Decision ${decision_id} recorded as "${data.decision}".`,
    });

    await applyDownstream(db, { evidence, decision, actorName: data.actorName });

    return { ok: true, message: `Decision ${decision_id} recorded. History created; nothing was overwritten.` };
  });

export const correctAssessment = createServerFn({ method: "POST" })
  .validator(
    z.object({
      assessmentRecordId: z.string().min(1).max(64),
      outcome: z.enum(OUTCOMES),
      explanation: z.string().min(8).max(800),
      changeReason: z.string().min(8).max(400),
      actorName: z.string().min(2).max(120),
      actorRole: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    if (data.actorRole !== "Reviewer") {
      return { ok: false, message: "Only the Reviewer role may correct an assessment." };
    }
    const db = context.getBase44().asServiceRole;
    const previous = await db.entities.EvidenceAssessment.get(data.assessmentRecordId);
    if (!previous) return { ok: false, message: "Assessment not found." };

    const assessment_id = await nextId(db, "EvidenceAssessment", "AS");
    const corrected = await db.entities.EvidenceAssessment.create({
      assessment_id,
      evidence_source_id: previous.evidence_source_id,
      evidence_requirement_id: previous.evidence_requirement_id,
      context_type: previous.context_type,
      context_id: previous.context_id,
      outcome: data.outcome,
      explanation: data.explanation,
      confidence_or_uncertainty: "Human judgement. No numeric confidence is recorded.",
      assessed_by: data.actorName,
      assessed_at: nowIso(),
      machine_generated: false,
      review_status: "reviewed",
      supersedes_assessment_id: previous.assessment_id,
    });

    await db.entities.EvidenceAssessment.update(previous.id, { review_status: "superseded" });

    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "assessment_corrected",
      related_record_type: "EvidenceAssessment",
      related_record_id: assessment_id,
      evidence_source_id: previous.evidence_source_id,
      summary: `Assessment ${assessment_id} supersedes ${previous.assessment_id} (outcome "${previous.outcome}" → "${data.outcome}"). Prior state retained.`,
    });
    await recordEvent(db, {
      actor_name: "System / process",
      actor_kind: "system",
      event_type: "state_superseded",
      related_record_type: "EvidenceAssessment",
      related_record_id: previous.assessment_id,
      evidence_source_id: previous.evidence_source_id,
      summary: `${previous.assessment_id} marked superseded. It remains readable and is not deleted.`,
    });

    await createVersionRecord(db, {
      record_type: "assessment",
      record_id: corrected.id,
      evidence_source_id: previous.evidence_source_id,
      changed_fields: ["outcome", "explanation", "review_status"],
      previous_values: JSON.stringify({ outcome: previous.outcome, review_status: "pending_review" }, null, 2),
      new_values: JSON.stringify({ outcome: data.outcome, review_status: "reviewed" }, null, 2),
      changed_by: data.actorName,
      change_reason: data.changeReason,
      summary: `Human assessment ${assessment_id} supersedes ${previous.assessment_id}.`,
    });

    return { ok: true, message: `Assessment corrected as ${assessment_id}. The prior assessment remains visible.` };
  });

export const correctDecision = createServerFn({ method: "POST" })
  .validator(
    z.object({
      decisionRecordId: z.string().min(1).max(64),
      decision: z.enum(DECISIONS),
      decisionReason: z.string().min(8).max(600),
      changeReason: z.string().min(8).max(400),
      actorName: z.string().min(2).max(120),
      actorRole: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    if (data.actorRole !== "Reviewer") {
      return { ok: false, message: "Only the Reviewer role may correct a decision." };
    }
    const db = context.getBase44().asServiceRole;
    const previous = await db.entities.EvidenceDecision.get(data.decisionRecordId);
    if (!previous) return { ok: false, message: "Decision not found." };
    if (previous.superseded_by_decision_id) {
      return { ok: false, message: `That decision was already superseded by ${previous.superseded_by_decision_id}.` };
    }
    const evidence = await db.entities.EvidenceSource.get(previous.evidence_source_id);

    const decision_id = await nextId(db, "EvidenceDecision", "DEC");
    const corrected = await db.entities.EvidenceDecision.create({
      decision_id,
      assessment_id: previous.assessment_id,
      decision: data.decision,
      decision_reason: data.decisionReason,
      decision_maker: data.actorName,
      decision_maker_role: data.actorRole,
      decision_timestamp: nowIso(),
      evidence_source_id: previous.evidence_source_id,
      evidence_version_reference: previous.evidence_version_reference,
      requirement_reference: previous.requirement_reference,
      requirement_version: previous.requirement_version,
      superseded_by_decision_id: "",
    });

    await db.entities.EvidenceDecision.update(previous.id, { superseded_by_decision_id: decision_id });

    await recordEvent(db, {
      actor_name: data.actorName,
      actor_kind: "human",
      actor_role: data.actorRole,
      event_type: "decision_corrected",
      related_record_type: "EvidenceDecision",
      related_record_id: decision_id,
      evidence_source_id: previous.evidence_source_id,
      summary: `Decision ${decision_id} supersedes ${previous.decision_id}. ${previous.decision_id} is retained with its original reason.`,
    });

    await createVersionRecord(db, {
      record_type: "decision",
      record_id: corrected.id,
      evidence_source_id: previous.evidence_source_id,
      changed_fields: ["decision", "decision_reason"],
      previous_values: JSON.stringify(
        { decision: previous.decision, decision_reason: previous.decision_reason },
        null,
        2,
      ),
      new_values: JSON.stringify({ decision: data.decision, decision_reason: data.decisionReason }, null, 2),
      changed_by: data.actorName,
      change_reason: data.changeReason,
      summary: `Decision ${decision_id} supersedes ${previous.decision_id}.`,
    });

    await applyDownstream(db, { evidence, decision: corrected, actorName: data.actorName });

    return { ok: true, message: `Decision corrected as ${decision_id}. ${previous.decision_id} remains visible.` };
  });

export const revertVersion = createServerFn({ method: "POST" })
  .validator(
    z.object({
      versionRecordId: z.string().min(1).max(64),
      changeReason: z.string().min(8).max(400),
      actorName: z.string().min(2).max(120),
      actorRole: z.enum(ROLES),
    }),
  )
  .handler(async ({ data, context }) => {
    if (data.actorRole !== "Reviewer") {
      return { ok: false, message: "Only the Reviewer role may restore a prior state." };
    }
    const db = context.getBase44().asServiceRole;
    const version = await db.entities.EvidenceVersion.get(data.versionRecordId);
    if (!version) return { ok: false, message: "Version not found." };
    if (version.is_current) return { ok: false, message: "That version is already current." };

    const evidence = await db.entities.EvidenceSource.get(version.evidence_source_id);

    if (version.record_type === "decision") {
      const source = await db.entities.EvidenceDecision.get(version.record_id);
      const all = await db.entities.EvidenceDecision.filter({ evidence_source_id: version.evidence_source_id });
      const current = all.find((d) => !d.superseded_by_decision_id);

      const decision_id = await nextId(db, "EvidenceDecision", "DEC");
      const restored = await db.entities.EvidenceDecision.create({
        decision_id,
        assessment_id: source.assessment_id,
        decision: source.decision,
        decision_reason: `Restored from version ${version.version_number}. ${data.changeReason}`,
        decision_maker: data.actorName,
        decision_maker_role: data.actorRole,
        decision_timestamp: nowIso(),
        evidence_source_id: source.evidence_source_id,
        evidence_version_reference: source.evidence_version_reference,
        requirement_reference: source.requirement_reference,
        requirement_version: source.requirement_version,
        superseded_by_decision_id: "",
      });
      if (current) await db.entities.EvidenceDecision.update(current.id, { superseded_by_decision_id: decision_id });

      await createVersionRecord(db, {
        record_type: "decision",
        record_id: restored.id,
        evidence_source_id: version.evidence_source_id,
        changed_fields: ["decision", "decision_reason"],
        previous_values: JSON.stringify(
          { decision: current?.decision ?? null, decision_reason: current?.decision_reason ?? null },
          null,
          2,
        ),
        new_values: JSON.stringify({ decision: restored.decision, decision_reason: restored.decision_reason }, null, 2),
        changed_by: data.actorName,
        change_reason: data.changeReason,
        summary: `Version ${version.version_number} restored as decision ${decision_id}.`,
      });

      await applyDownstream(db, { evidence, decision: restored, actorName: data.actorName });
      return { ok: true, message: `Version ${version.version_number} restored as ${decision_id}. Nothing was deleted.` };
    }

    if (version.record_type === "assessment") {
      const source = await db.entities.EvidenceAssessment.get(version.record_id);
      const all = await db.entities.EvidenceAssessment.filter({ evidence_source_id: version.evidence_source_id });
      const current = all.find((a) => a.review_status !== "superseded");

      const assessment_id = await nextId(db, "EvidenceAssessment", "AS");
      const restored = await db.entities.EvidenceAssessment.create({
        assessment_id,
        evidence_source_id: source.evidence_source_id,
        evidence_requirement_id: source.evidence_requirement_id,
        context_type: source.context_type,
        context_id: source.context_id,
        outcome: source.outcome,
        explanation: source.explanation,
        confidence_or_uncertainty: source.confidence_or_uncertainty,
        assessed_by: data.actorName,
        assessed_at: nowIso(),
        machine_generated: false,
        review_status: "reviewed",
        supersedes_assessment_id: current?.assessment_id ?? "",
      });
      if (current) await db.entities.EvidenceAssessment.update(current.id, { review_status: "superseded" });

      await createVersionRecord(db, {
        record_type: "assessment",
        record_id: restored.id,
        evidence_source_id: version.evidence_source_id,
        changed_fields: ["outcome", "explanation"],
        previous_values: JSON.stringify({ outcome: current?.outcome ?? null }, null, 2),
        new_values: JSON.stringify({ outcome: restored.outcome }, null, 2),
        changed_by: data.actorName,
        change_reason: data.changeReason,
        summary: `Version ${version.version_number} restored as assessment ${assessment_id}.`,
      });

      return { ok: true, message: `Version ${version.version_number} restored as ${assessment_id}. Nothing was deleted.` };
    }

    return { ok: false, message: "Only assessment and decision versions can be restored in this prototype." };
  });