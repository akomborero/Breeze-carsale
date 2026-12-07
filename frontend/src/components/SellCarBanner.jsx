import { Link } from 'react-router-dom';
import { Check, Play } from 'lucide-react';

const points = [
  'A fair, transparent valuation',
  'Direct support from our team',
  'A smooth, straightforward process',
];

export default function SellCarBanner() {
  return (
    <section className="bg-white py-16 md:py-24 px-5 md:px-8">
      <div className="max-w-[1400px] mx-auto grid lg:grid-cols-2 overflow-hidden rounded-[2rem] border border-black/5">
        <div className="relative min-h-[360px] lg:min-h-[520px] overflow-hidden">
          <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=1400" alt="Scenic mountain road" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/70 via-transparent to-transparent" />
          <div className="absolute bottom-10 left-10 right-10">
            <button aria-label="Watch our story" className="w-16 h-16 rounded-full bg-white/95 text-[#0B0D0F] flex items-center justify-center shadow-xl hover:scale-105 transition-transform">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </button>
          </div>
        </div>

        <div className="relative bg-[#F5F5F2] p-10 md:p-14 flex flex-col justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(200,245,66,0.16),transparent_50%)] pointer-events-none" />
          <p className="relative inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[#0B0D0F] mb-4"><span className="w-2 h-2 rounded-full bg-[#0B0D0F]" />Sell with Breeze CarDealership</p>
          <h2 className="relative text-3xl md:text-4xl font-extrabold tracking-tight text-[#0B0D0F] leading-[1.05]">Get A Fair Price For Your Car — Sell To Us Today</h2>
          <p className="relative mt-5 text-sm md:text-base leading-relaxed text-[#5E646C] max-w-lg">We are committed to providing our customers with exceptional service, competitive pricing, and a wide range of options.</p>
          <ul className="relative mt-8 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm font-semibold text-[#0B0D0F]">
                <span className="w-6 h-6 rounded-full bg-[#0B0D0F] text-[#C8F542] flex items-center justify-center shrink-0"><Check className="w-3.5 h-3.5" /></span>
                {point}
              </li>
            ))}
          </ul>
          <Link to="/sell" className="relative mt-10 inline-flex items-center justify-center self-start bg-[#C8F542] text-[#0B0D0F] px-7 py-4 rounded-xl font-extrabold text-sm hover:bg-[#d7fb6a] transition-colors shadow-[0_12px_30px_rgba(200,245,66,0.35)]">
            Get Started
          </Link>
        </div>
      </div>
    </section>
  );
}
