import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import useRecords from "@/lib/useRecords";
import PageHeader from "@/components/workbench/PageHeader";
import Panel from "@/components/workbench/Panel";
import AuditList from "@/components/workbench/AuditList";
import { byNewest } from "@/lib/derive";

export const Route = createFileRoute("/audit")({
  head: () => ({
    meta: [
      { title: "Audit trail · SynergyFlow" },
      { name: "description", content: "Every consequential event with timestamp, actor, event type and related record." },
    ],
  }),
  component: AuditTrail,
});

const FILTERS = [
  { key: "all", label: "All events" },
  { key: "human", label: "Human actions" },
  { key: "system", label: "System / process" },
];

function AuditTrail() {
  const [filter, setFilter] = useState("all");

  const { data, loading, error } = useRecords(async () => {
    const events = await base44.entities.AuditEvent.list();
    return { events };
  }, []);

  const events = byNewest(data?.events ?? [], "event_at").filter(
    (event) => filter === "all" || event.actor_kind === filter,
  );

  return (
    <div className="max-w-[980px]">
      <PageHeader
        eyebrow="Provenance"
        title="Audit trail"
        description="System processing is kept distinct from human action. Every entry carries a timestamp, an actor, an event type and the record it relates to."
        actions={
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilter(item.key)}
                className={
                  filter === item.key
                    ? "rounded-[3px] border border-[#17181a] bg-[#17181a] px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-white"
                    : "rounded-[3px] border border-[#d6d5ce] bg-white px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#55565a] hover:border-[#17181a]"
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      />

      <Panel
        label={`${events.length} event${events.length === 1 ? "" : "s"}`}
        title="Recorded events"
        description="Append-only. Events are never edited or removed by the workbench."
      >
        {loading && !data && (
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">Loading trail…</p>
        )}
        {error && <p className="text-[12px] text-[#9c3b32]">{error.message}</p>}
        <AuditList events={events} />
      </Panel>
    </div>
  );
}