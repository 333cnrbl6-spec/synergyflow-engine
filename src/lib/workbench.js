export const NAV = [
  { to: "/", label: "Overview", index: "01" },
  { to: "/inbox", label: "Evidence inbox", index: "02" },
  { to: "/review", label: "Review queue", index: "03" },
  { to: "/processing", label: "Processing & exceptions", index: "04" },
  { to: "/versions", label: "Version history", index: "05" },
  { to: "/audit", label: "Audit trail", index: "06" },
  { to: "/submit", label: "Submit evidence", index: "07" },
];

const NEUTRAL = "border-[#dcdbd4] bg-[#f3f2ee] text-[#55565a]";
const INFO = "border-[#c3d3e6] bg-[#ecf1f8] text-[#2c4f7c]";
const OK = "border-[#c2dbcd] bg-[#eaf3ee] text-[#2f6b4f]";
const DANGER = "border-[#eccac5] bg-[#fbeeec] text-[#9c3b32]";
const WARN = "border-[#e8d9b4] bg-[#fbf3e2] text-[#8a5a12]";
const PURPLE = "border-[#d9cdea] bg-[#f2eef8] text-[#5a4576]";
const INK = "border-[#17181a] bg-[#17181a] text-white";

export const BADGES = {
  status: {
    pending: { label: "Pending", cls: NEUTRAL },
    processing: { label: "Processing", cls: INFO },
    completed: { label: "Completed", cls: OK },
    failed: { label: "Failed", cls: DANGER },
    retry_pending: { label: "Retry pending", cls: WARN },
    manual_review_required: { label: "Manual review", cls: PURPLE },
    submitted: { label: "Submitted", cls: NEUTRAL },
    processed: { label: "Processed", cls: INFO },
    under_review: { label: "Under review", cls: WARN },
    decided: { label: "Decided", cls: OK },
  },
  review: {
    pending_review: { label: "Awaiting human review", cls: WARN },
    reviewed: { label: "Reviewed", cls: OK },
    not_required: { label: "Review not required", cls: NEUTRAL },
    superseded: { label: "Superseded", cls: PURPLE },
  },
  outcome: {
    supports: { label: "Supports", cls: OK },
    contradicts: { label: "Contradicts", cls: DANGER },
    insufficient: { label: "Insufficient", cls: WARN },
    irrelevant: { label: "Irrelevant", cls: NEUTRAL },
    unresolved: { label: "Unresolved", cls: INFO },
    disputed: { label: "Disputed", cls: PURPLE },
  },
  decision: {
    accepted: { label: "Accepted", cls: OK },
    corrected: { label: "Corrected", cls: INFO },
    rejected: { label: "Rejected", cls: DANGER },
    further_evidence_required: { label: "Further evidence required", cls: WARN },
    disputed: { label: "Disputed", cls: PURPLE },
    superseded: { label: "Superseded", cls: NEUTRAL },
  },
  downstream: {
    awaiting_evidence: { label: "Awaiting evidence", cls: NEUTRAL },
    awaiting_review: { label: "Awaiting review", cls: WARN },
    completion_authorised: { label: "Completion authorised", cls: OK },
    blocked: { label: "Blocked", cls: DANGER },
  },
  actor: {
    human: { label: "Human action", cls: INK },
    system: { label: "System / process", cls: INFO },
  },
};

export const LIFECYCLE_NOTE =
  "No stage advances automatically. Each record keeps its own author, timestamp and reason, and later records never rewrite earlier ones.";

export function fmtDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return `${d.toLocaleString("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })} UTC`;
}

export function fmtDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-GB", { timeZone: "UTC", day: "2-digit", month: "short", year: "numeric" });
}

export function humanise(value) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).replace(/_/g, " ");
}

export const SIMULATED_LABEL = "Simulated processing output — not external AI analysis";