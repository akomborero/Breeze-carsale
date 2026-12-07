import Breadcrumbs from './Breadcrumbs';

export default function PageHero({ eyebrow, title, description, items, actions, children }) {
  return (
    <section className="relative overflow-hidden pt-8 pb-12 md:pt-12 md:pb-16 px-5 md:px-8">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,245,66,0.16),transparent_45%)] pointer-events-none" />
      <div className="relative max-w-[1400px] mx-auto">
        <Breadcrumbs items={items} />
        <div className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            {eyebrow && (
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em]">
                <span className="w-2 h-2 rounded-full bg-[#C8F542]" /> {eyebrow}
              </span>
            )}
            <h1 className="mt-6 text-[clamp(2.8rem,6vw,5.5rem)] font-extrabold tracking-tight leading-[0.95] text-[#0B0D0F]">
              {title}
            </h1>
            {description && (
              <p className="mt-6 text-base md:text-lg text-[#5E646C] leading-relaxed max-w-2xl">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}
