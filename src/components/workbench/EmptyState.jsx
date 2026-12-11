export default function EmptyState({ title, description }) {
  return (
    <div className="rounded-[3px] border border-dashed border-[#dcdbd4] bg-[#faf9f6] px-4 py-8 text-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a8a79f]">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-[#86868b]">{description}</p>}
    </div>
  );
}