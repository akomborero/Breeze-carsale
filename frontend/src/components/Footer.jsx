import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B0D0F] text-white px-5 md:px-8 pt-16 pb-10 border-t border-white/5">
      <div className="max-w-[1400px] mx-auto">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#14181C] border border-white/5 p-8 md:p-12 mb-16">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,245,66,0.18),transparent_45%)]" />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8F542] mb-4">Let's talk</p>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-[0.95]">
                Your next car is
                <span className="block text-white/45">a conversation away.</span>
              </h2>
            </div>
            <a href="https://wa.me/263771716547" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 self-start bg-[#C8F542] text-[#0B0D0F] px-7 py-4 rounded-full font-bold text-sm hover:bg-[#d7fb6a] transition-colors shrink-0">
              Chat on WhatsApp <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/8">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#C8F542] text-[#0B0D0F] flex items-center justify-center font-black text-lg">B</span>
              <span className="text-2xl font-extrabold tracking-tight">Breeze <span className="text-white/45">CarDealership</span></span>
            </Link>
            <p className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#C8F542]"><span className="h-1.5 w-1.5 rounded-full bg-[#C8F542]" />Find cars for sale in and near you</p>
            <p className="mt-3 text-sm leading-relaxed text-white/55 max-w-sm">Premium pre-owned and new vehicles in Zimbabwe. Curated inventory, transparent pricing, and a team that actually picks up the phone.</p>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">Navigate</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link to="/cars" className="hover:text-white transition-colors">Inventory</Link></li>
              <li><Link to="/sell" className="hover:text-white transition-colors">Sell your car</Link></li>
              <li><Link to="/news" className="hover:text-white transition-colors">Journal</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li><a href="tel:+263771716547" className="hover:text-white transition-colors">0771716547</a></li>
              <li><a href="mailto:breezecardealership@gmail.com" className="hover:text-white transition-colors break-all">breezecardealership@gmail.com</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">Visit</h4>
            <p className="text-sm text-white/70 leading-relaxed">Gweru, Zimbabwe</p>
            <div className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#C8F542]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8F542]" /> Open for enquiries
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-white/40">
          <span>© 2026 Breeze CarDealership. All rights reserved.</span>
          <span>Designed &amp; Developed by <span className="text-white/65 font-medium">Makomborero Chidziva</span></span>
        </div>
      </div>
    </footer>
  );
}
