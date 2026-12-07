import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Sparkles, Handshake, MapPin } from 'lucide-react';

const pillars = [
  { icon: ShieldCheck, title: 'Hand-picked quality', desc: 'Every vehicle is selected with care, so you browse inventory you can actually trust.' },
  { icon: Sparkles, title: 'Transparent pricing', desc: 'Clear numbers on every listing. No games, no surprises — just honest conversations.' },
  { icon: Handshake, title: 'Direct & human', desc: 'Talk to a real team who knows the cars. We help you decide, not pressure you.' },
  { icon: MapPin, title: 'Built for Zimbabwe', desc: 'Based in Gweru, serving buyers across the country with local knowledge.' },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-[#F5F5F2] py-20 md:py-28 px-5 md:px-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-4">Why Breeze CarDealership</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[0.95] text-[#0B0D0F]">
              Car buying,
              <span className="block text-[#5E646C]">done right.</span>
            </h2>
            <p className="mt-6 text-[#5E646C] leading-relaxed max-w-sm">We built Breeze CarDealership around a simple idea: buying a car should feel clear, calm, and confident.</p>
            <Link to="/about" className="mt-8 inline-flex items-center gap-2 bg-[#0B0D0F] text-white px-6 py-3.5 rounded-full font-semibold text-sm hover:bg-[#1a1f24] transition-colors">
              Our story <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
            {pillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="group bg-white border border-black/5 rounded-3xl p-7 md:p-8 hover:shadow-[0_20px_60px_rgba(11,13,15,0.07)] transition-all duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-[#0B0D0F] text-[#C8F542] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-[#0B0D0F]/20">0{i + 1}</span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-[#0B0D0F]">{p.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5E646C]">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
