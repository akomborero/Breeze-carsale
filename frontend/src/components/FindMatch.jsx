import { Link } from 'react-router-dom';
import { ArrowUpRight, Car, BadgeDollarSign, Newspaper, Building2 } from 'lucide-react';

const LINKS = [
  { label: 'Browse Inventory', desc: 'Every car, one place', to: '/cars', icon: Car },
  { label: 'Sell Your Car', desc: 'Get a fair valuation', to: '/sell', icon: BadgeDollarSign },
  { label: 'News & Journal', desc: 'Stories & updates', to: '/news', icon: Newspaper },
  { label: 'About Breeze CarDealership', desc: 'Who we are', to: '/about', icon: Building2 },
];

export default function FindMatch() {
  return (
    <section className="bg-[#F5F5F2] py-8 md:py-10 px-5 md:px-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.to} to={link.to} className="group relative bg-white border border-black/5 rounded-3xl p-6 hover:border-black/10 hover:shadow-[0_20px_60px_rgba(11,13,15,0.08)] transition-all duration-300">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#F5F5F2] text-[#0B0D0F] flex items-center justify-center group-hover:bg-[#C8F542] transition-colors duration-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-[#0B0D0F]/25 group-hover:text-[#0B0D0F] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
                <div className="mt-8">
                  <div className="text-base font-bold text-[#0B0D0F] tracking-tight">{link.label}</div>
                  <div className="text-sm text-[#5E646C] mt-1">{link.desc}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
