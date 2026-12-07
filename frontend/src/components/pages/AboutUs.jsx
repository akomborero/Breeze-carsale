import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, ShieldCheck, Sparkles, MessageCircle, MapPin, Search, ClipboardCheck, KeyRound, Quote } from 'lucide-react';
import Seo from '../Seo';
import { organizationSchema } from '../../utils/organizationSchema';
import { websiteSchema, breadcrumbSchema } from '../../utils/seoData';
import Breadcrumbs from '../Breadcrumbs';

const facts = [
  { value: 'Gweru, Zimbabwe', label: 'Where we are' },
  { value: 'Pre-owned & new', label: 'What we list' },
  { value: 'Clearly listed', label: 'How we price' },
  { value: 'Direct enquiries', label: 'How we work' },
];

const values = [
  { icon: ShieldCheck, title: 'Considered inventory', desc: 'Every vehicle we list is one we would enquire about ourselves. We share the details we have, and we tell you when we need to check something.' },
  { icon: Sparkles, title: 'Clarity over cleverness', desc: 'Prices are shown on each listing. We would rather give you a straight answer than a sales pitch.' },
  { icon: MessageCircle, title: 'A real conversation', desc: 'You speak with our team directly. Ask about availability, condition, or next steps — we will help you work it out.' },
  { icon: MapPin, title: 'Rooted in Zimbabwe', desc: 'Based in Gweru and serving buyers across the country, with an understanding of what local drivers actually need.' },
];

const steps = [
  { icon: Search, title: 'Explore', desc: 'Browse the vehicles currently listed. Every car shows the details we hold — year, mileage, transmission, fuel type and price.' },
  { icon: ClipboardCheck, title: 'Enquire', desc: 'Contact us about the one you like. We confirm availability and answer the questions that matter before you commit.' },
  { icon: KeyRound, title: 'Decide', desc: 'Arrange a viewing where possible, discuss the next steps with our team, and move forward only when it feels right.' },
];

export default function AboutUs() {
  return (
    <div className="bg-[#F5F5F2] text-[#0B0D0F]">
      <Seo
        title="About — Breeze CarDealership"
        description="Learn about Breeze CarDealership, our approach to carefully chosen vehicles, clear pricing, and direct, honest service in Zimbabwe."
        url="/about"
        schema={[organizationSchema, websiteSchema, breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'About Us', url: '/about' },
        ])]}
      />

      {/* Hero */}
      <section className="relative overflow-hidden pt-8 pb-16 md:pt-12 md:pb-24 px-5 md:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,245,66,0.18),transparent_45%)] pointer-events-none" />
        <div className="relative max-w-[1400px] mx-auto">
          <Breadcrumbs items={[{ name: 'Home', url: '/' }, { name: 'About Us', url: '/about' }]} />

          <div className="mt-12 grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em]">
                <span className="w-2 h-2 rounded-full bg-[#C8F542]" /> About Breeze CarDealership
              </span>
              <h1 className="mt-7 text-[clamp(2.8rem,6.5vw,6rem)] font-extrabold tracking-tight leading-[0.92]">
                A better way to find
                <span className="block text-[#5E646C]">your next car.</span>
              </h1>
              <p className="mt-7 text-lg md:text-xl text-[#5E646C] leading-relaxed max-w-xl">
                We are a Gweru-based dealership built around one idea: choosing a car should feel clear, calm, and genuinely human.
              </p>
              <p className="mt-4 text-base text-[#5E646C] leading-relaxed max-w-xl">
                Carefully chosen vehicles, plainly listed prices, and a real person on the other end of the conversation.
              </p>
              <div className="mt-10 flex flex-wrap gap-3">
                <Link to="/cars" className="inline-flex items-center gap-2 bg-[#0B0D0F] text-white px-7 py-4 rounded-full font-bold text-sm hover:bg-[#1a1f24] transition-colors">
                  Explore inventory <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link to="/sell" className="inline-flex items-center gap-2 bg-white text-[#0B0D0F] border border-black/10 px-7 py-4 rounded-full font-bold text-sm hover:bg-[#F5F5F2] transition-colors">
                  Sell your car <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] rounded-[2rem] overflow-hidden shadow-[0_30px_90px_rgba(11,13,15,0.16)]">
                <img src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=1200" alt="Vehicle at Breeze CarDealership" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/45 via-transparent to-transparent" />
              </div>
              <div className="absolute -bottom-6 -left-2 sm:-left-6 w-44 sm:w-52 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-[#F5F5F2] shadow-xl hidden sm:block">
                <img src="https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800" alt="Vehicle interior" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -top-4 -right-2 sm:-right-4 bg-white border border-black/5 rounded-2xl p-4 shadow-[0_18px_50px_rgba(11,13,15,0.12)] hidden md:block">
                <div className="w-10 h-10 rounded-xl bg-[#C8F542] text-[#0B0D0F] flex items-center justify-center"><ShieldCheck className="w-5 h-5" /></div>
                <div className="mt-3 text-sm font-bold text-[#0B0D0F]">Built on trust</div>
                <div className="text-xs text-[#5E646C] mt-1">Every enquiry matters</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Facts */}
      <section className="border-y border-black/5 bg-white">
        <div className="max-w-[1400px] mx-auto px-5 md:px-8 grid grid-cols-2 lg:grid-cols-4 divide-x divide-black/5">
          {facts.map((fact) => (
            <div key={fact.label} className="px-2 md:px-8 py-8 md:py-10">
              <div className="text-base md:text-xl font-extrabold tracking-tight text-[#0B0D0F]">{fact.value}</div>
              <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5E646C]">{fact.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="py-20 md:py-28 px-5 md:px-8">
        <div className="max-w-[1400px] mx-auto grid lg:grid-cols-12 gap-12 lg:gap-20">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-5">Our story</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[0.96]">
              Buying a car shouldn't
              <span className="block text-[#5E646C]">feel like hard work.</span>
            </h2>
            <div className="mt-8 w-14 h-1 bg-[#C8F542]" />
            <p className="mt-8 text-base leading-relaxed text-[#5E646C]">
              Breeze CarDealership grew out of a simple frustration: too much of car buying is unclear. Prices hide, condition is vague, and answers are slow. We decided to do the opposite.
            </p>
            <p className="mt-4 text-base leading-relaxed text-[#5E646C]">
              So we keep things straightforward. We list the vehicles we have, show the information we hold, and stay available while you decide. Whether you need a reliable daily driver or something with a little more presence, our team will help you explore what is actually available.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[2rem] overflow-hidden bg-[#0B0D0F] relative min-h-[340px] md:min-h-[440px]">
              <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=1600" alt="Premium vehicle" className="absolute inset-0 w-full h-full object-cover opacity-70" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F] via-[#0B0D0F]/70 to-transparent" />
              <div className="relative p-8 md:p-14 max-w-xl flex h-full flex-col justify-center">
                <Quote className="w-10 h-10 text-[#C8F542] mb-6" />
                <p className="text-2xl md:text-4xl font-bold tracking-tight leading-tight text-white">
                  We would rather answer every question than rush a decision.
                </p>
                <p className="mt-6 text-sm text-white/55">— The Breeze CarDealership team, Gweru</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['Hand-picked', 'Transparent', 'Direct'].map((word, i) => (
                <div key={word} className="bg-white border border-black/5 rounded-2xl p-5">
                  <span className="text-xs font-bold text-[#C8F542] bg-[#0B0D0F] px-2 py-1 rounded-md">0{i + 1}</span>
                  <div className="mt-4 font-bold text-[#0B0D0F]">{word}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-20 md:py-28 px-5 md:px-8 border-t border-black/5">
        <div className="max-w-[1400px] mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-4">What we stand for</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[0.96]">The Breeze CarDealership standard.</h2>
            <p className="mt-5 text-base text-[#5E646C] leading-relaxed">Four commitments that shape how we list, how we talk, and how we help.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((value, i) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="group bg-[#F5F5F2] border border-black/5 rounded-[1.75rem] p-7 hover:bg-[#0B0D0F] hover:text-white transition-colors duration-300">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#0B0D0F] text-[#C8F542] group-hover:bg-[#C8F542] group-hover:text-[#0B0D0F] flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-[#0B0D0F]/20 group-hover:text-white/30">0{i + 1}</span>
                  </div>
                  <h3 className="mt-8 text-lg font-bold tracking-tight">{value.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5E646C] group-hover:text-white/60 transition-colors">{value.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-20 md:py-28 px-5 md:px-8">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-4">How it works</p>
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[0.96]">Three steps. No guesswork.</h2>
            </div>
            <p className="text-sm text-[#5E646C] max-w-sm">A clear path from browsing to a decision you feel good about.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="relative bg-white border border-black/5 rounded-[1.75rem] p-7 md:p-8">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#C8F542] text-[#0B0D0F] flex items-center justify-center"><Icon className="w-5 h-5" /></div>
                    <span className="text-5xl font-extrabold text-[#0B0D0F]/5">0{i + 1}</span>
                  </div>
                  <h3 className="mt-8 text-xl font-bold tracking-tight">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5E646C]">{step.desc}</p>
                  {i < steps.length - 1 && <ArrowRight className="hidden md:block absolute -right-4 top-1/2 w-5 h-5 text-[#0B0D0F]/20 z-10" />}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 md:px-8 pb-20 md:pb-28">
        <div className="max-w-[1400px] mx-auto relative overflow-hidden rounded-[2rem] bg-[#0B0D0F] text-white p-10 md:p-16">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,245,66,0.22),transparent_50%)]" />
          <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8F542] mb-5">Let's begin</p>
              <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[0.94]">
                Your next car starts
                <span className="block text-white/45">with a conversation.</span>
              </h2>
              <p className="mt-6 text-base text-white/60 leading-relaxed">Browse what's available, or talk to our team in Gweru about what you're looking for.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link to="/cars" className="inline-flex items-center justify-center gap-2 bg-[#C8F542] text-[#0B0D0F] px-7 py-4 rounded-full font-bold text-sm hover:bg-[#d7fb6a] transition-colors">
                View inventory <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a href="https://wa.me/263771716547" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/15 text-white px-7 py-4 rounded-full font-bold text-sm hover:bg-white/15 transition-colors">
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
