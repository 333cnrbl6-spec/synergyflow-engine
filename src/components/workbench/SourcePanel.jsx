import Panel from "@/components/workbench/Panel";
import Field from "@/components/workbench/Field";
import StatusBadge from "@/components/workbench/StatusBadge";
import { fmtDateTime, humanise } from "@/lib/workbench";

const formatSize = (bytes) => {
  if (!bytes) return "0 bytes (metadata only)";
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function SourcePanel({ source, context }) {
  return (
    <Panel
      tone="source"
      label="Original source — immutable"
      title={source.title}
      description="Recorded once at submission. Processing, interpretation and review never rewrite this record."
      actions={<StatusBadge kind="status" value={source.current_status} />}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Evidence id" value={source.evidence_id} />
        <Field label="Evidence type" value={humanise(source.evidence_type)} />
        <Field label="Original filename" value={source.original_filename || "—"} />
        <Field label="MIME type" value={source.mime_type} />
        <Field label="File size" value={formatSize(source.file_size)} />
        <Field label="Content checksum" value={source.content_checksum} />
        <Field label="Source / custody" value={source.source_or_custody} />
        <Field label="Captured / received" value={fmtDateTime(source.captured_or_received_at)} />
        <Field label="Submitted by" value={source.submitted_by} />
        <Field
          label="Operational context"
          value={`${humanise(source.operational_context_type)} · ${source.operational_context_id}`}
        />
        <Field label="Access classification" value={humanise(source.access_classification)} />
        <Field label="Retention state" value={humanise(source.retention_state)} />
        <Field label="Stored reference" value={source.file_reference} />
        <Field label="Recorded at" value={fmtDateTime(source.created_at)} />
        <Field
          label="Downstream context"
          value={context ? `${context.context_id} · ${humanise(context.downstream_state)}` : "not linked"}
        />
      </div>

      <p className="mt-4 border-t border-[#dbe5ec] pt-3 text-[11px] leading-relaxed text-[#33526b]">
        These values are the source of truth. No derivative, assessment or decision below may alter them — corrections
        create new versions instead.
      </p>
    </Panel>
  );
}