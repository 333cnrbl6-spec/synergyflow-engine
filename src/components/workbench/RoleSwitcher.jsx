import { useActingRole } from "@/components/workbench/ActingRole";

export default function RoleSwitcher({ compact = false }) {
  const { identity, identities, setIdentityId } = useActingRole();

  return (
    <div className="rounded-[3px] border border-[#e0dfd9] bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#86868b]">Acting as (synthetic)</span>
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#a8a79f]">{identity.role}</span>
      </div>
      <select
        value={identity.id}
        onChange={(event) => setIdentityId(event.target.value)}
        className="mt-2 w-full rounded-[3px] border border-[#e0dfd9] bg-[#faf9f6] px-2 py-1.5 font-mono text-[11px] text-[#17181a] outline-none focus:border-[#17181a]"
      >
        {identities.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
      {!compact && <p className="mt-2 text-[11px] leading-snug text-[#86868b]">{identity.note}</p>}
      <p className="mt-2 border-t border-[#eeece6] pt-2 text-[10px] leading-snug text-[#a8a79f]">
        Demonstration role model only. Not production identity or security assurance.
      </p>
    </div>
  );
}