import StatusBadge from "@/components/workbench/StatusBadge";
import { fmtDateTime, humanise } from "@/lib/workbench";

export default function AuditList({ events }) {
  if (!events || events.length === 0) {
    return (
      <p className="rounded-[3px] border border-dashed border-[#dcdbd4] bg-[#faf9f6] px-4 py-6 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">
        No events recorded
      </p>
    );
  }

  return (
    <ol className="divide-y divide-[#f2f0ea]">
      {events.map((event) => (
        <li key={event.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          <div className="mt-1 h-full w-px shrink-0 bg-transparent">
            <span
              className={
                event.actor_kind === "system"
                  ? "block h-1.5 w-1.5 rounded-full bg-[#2c4f7c]"
                  : "block h-1.5 w-1.5 rounded-full bg-[#17181a]"
              }
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] text-[#86868b]">{fmtDateTime(event.event_at)}</span>
              <StatusBadge kind="actor" value={event.actor_kind} />
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#a8a79f]">
                {humanise(event.event_type)}
              </span>
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-[#3f3f3c]">{event.summary}</p>
            <p className="mt-0.5 font-mono text-[10px] text-[#a8a79f]">
              {event.actor_name}
              {event.actor_role ? ` · ${event.actor_role}` : ""}
              {event.related_record_type ? ` · ${event.related_record_type} ${event.related_record_id}` : ""}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}