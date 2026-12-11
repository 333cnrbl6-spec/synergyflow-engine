export function latestJob(jobs) {
  if (!jobs || jobs.length === 0) return null;
  return [...jobs].sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)))[0];
}

export function processingState(jobs) {
  if (!jobs || jobs.length === 0) return "pending";
  if (jobs.some((job) => job.status === "failed")) return "failed";
  if (jobs.some((job) => job.status === "manual_review_required")) return "manual_review_required";
  if (jobs.some((job) => job.status === "retry_pending")) return "retry_pending";
  if (jobs.some((job) => job.status === "processing")) return "processing";
  if (jobs.some((job) => job.status === "pending")) return "pending";
  if (jobs.every((job) => job.status === "completed")) return "completed";
  return "pending";
}

export function reviewState(assessments) {
  const live = (assessments ?? []).filter((a) => a.review_status !== "superseded");
  if (live.length === 0) return "pending_review";
  if (live.some((a) => a.review_status === "pending_review")) return "pending_review";
  return "reviewed";
}

export function currentDecision(decisions) {
  return (decisions ?? []).find((d) => !d.superseded_by_decision_id) ?? null;
}

export function currentAssessment(assessments) {
  return (assessments ?? []).find((a) => a.review_status !== "superseded") ?? null;
}

export function byNewest(records, field = "created_date") {
  return [...(records ?? [])].sort((a, b) => String(b[field]).localeCompare(String(a[field])));
}