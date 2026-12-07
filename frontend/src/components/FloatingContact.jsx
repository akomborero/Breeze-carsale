import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, CalendarCheck } from 'lucide-react';

const WHATSAPP_URL = `https://wa.me/263771716547?text=${encodeURIComponent('Hello Breeze CarDealership, I would like to enquire about a vehicle.')}`;

export default function FloatingContact() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 md:bottom-8 md:right-8">
      <Link
        to="/cars"
        className="group flex items-center gap-3 rounded-full bg-[#0B0D0F] py-2 pl-4 pr-2 text-white shadow-[0_18px_45px_rgba(11,13,15,0.28)] transition-transform hover:-translate-y-0.5"
      >
        <span className="hidden text-xs font-bold sm:block">Book a viewing</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C8F542] text-[#0B0D0F]">
          <CalendarCheck className="h-5 w-5" />
        </span>
      </Link>

      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center gap-3 rounded-full bg-[#25D366] py-2 pl-4 pr-2 text-white shadow-[0_18px_45px_rgba(37,211,102,0.35)] transition-transform hover:-translate-y-0.5"
      >
        <span className="hidden text-xs font-bold sm:block">Chat on WhatsApp</span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
          <MessageCircle className="h-5 w-5" />
        </span>
      </a>
    </div>
  );
}
