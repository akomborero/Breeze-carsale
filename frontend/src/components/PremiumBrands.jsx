import { ArrowUpRight } from 'lucide-react';

const brands = [
  { name: 'Audi', mark: '◯◯◯◯' },
  { name: 'BMW', mark: '◉' },
  { name: 'Ford', mark: 'FORD' },
  { name: 'Mercedes Benz', mark: '✧' },
  { name: 'Peugeot', mark: '♞' },
  { name: 'Volkswagen', mark: 'Ⓥ' },
];

export default function PremiumBrands() {
  return (
    <section className="bg-[#F5F5F2] py-14 md:py-20 px-5 md:px-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-3">Discover by make</p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#0B0D0F] leading-[0.95]">Explore Our Premium Brands</h2>
          </div>
          <a href="/cars" className="hidden sm:inline-flex items-center gap-2 text-sm font-bold text-[#0B0D0F] hover:text-[#5E646C] transition-colors shrink-0">
            Show all brands <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {brands.map((brand) => (
            <a key={brand.name} href="/cars" className="group bg-white border border-black/5 rounded-2xl aspect-[4/3] flex flex-col items-center justify-center gap-3 hover:shadow-[0_18px_50px_rgba(11,13,15,0.08)] hover:-translate-y-1 transition-all duration-300">
              <span className="text-3xl font-black text-[#0B0D0F] group-hover:scale-110 transition-transform">{brand.mark}</span>
              <span className="text-sm font-semibold text-[#5E646C] group-hover:text-[#0B0D0F] transition-colors">{brand.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
