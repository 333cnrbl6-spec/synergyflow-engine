export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-3xl">
        {eyebrow && (
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-[#86868b]">{eyebrow}</p>
        )}
        <h1 className="mt-2 font-display text-[28px] leading-[1.1] tracking-[-0.01em] text-[#17181a] sm:text-[34px]">
          {title}
        </h1>
        {description && <p className="mt-2 text-[13px] leading-relaxed text-[#55565a]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}