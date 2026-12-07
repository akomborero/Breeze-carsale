import { Link } from 'react-router-dom';
import { Calendar, Gauge, Fuel, Phone, MessageCircle, PhoneCall } from 'lucide-react';

const PHONE_DISPLAY = '0771716547';
const PHONE_INTERNATIONAL = '+263771716547';
const WHATSAPP_NUMBER = '263771716547';

function formatMileage(value) {
  if (value === undefined || value === null || value === '' || value === 'N/A') return 'Mileage on request';
  const num = Number(value);
  return Number.isFinite(num) ? `${num.toLocaleString()} km` : `${value} km`;
}

/**
 * Vehicle card matching the reference dealership layout:
 * photo with price pill (+ Featured badge), make, title, description,
 * availability line, spec row, then Call now / WhatsApp / Request callback.
 */
export default function CarCard({ car, featured = false }) {
  const title = `${car.make || ''} ${car.model || ''}`.trim() || 'Vehicle';
  const priceLabel = typeof car.price === 'number' || (car.price && !String(car.price).startsWith('$'))
    ? `$${Number(car.price || 0).toLocaleString()}`
    : car.price || 'Contact for price';
  const yearLabel = car.year && car.year !== 'N/A' ? String(car.year) : '';
  const statusLabel = car.status ? `${car.status.charAt(0).toUpperCase()}${car.status.slice(1)}` : 'Available';
  const description = (car.description || '').trim()
    || `${yearLabel ? `${yearLabel} ` : ''}${title} available at Breeze CarDealership in Gweru. Contact our team to confirm availability and arrange a viewing.`;

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Breeze CarDealership, I am interested in the ${yearLabel ? `${yearLabel} ` : ''}${title} listed for ${priceLabel}. Is it still available?`
  )}`;
  const callbackHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Breeze CarDealership, please call me back about the ${yearLabel ? `${yearLabel} ` : ''}${title} listed for ${priceLabel}. My number is ${PHONE_DISPLAY}.`
  )}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_1px_3px_rgba(11,13,15,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(11,13,15,0.12)]">
      <Link to={`/cars/${car.id}`} className="relative block aspect-[16/10] overflow-hidden bg-[#ECEEE9]" aria-label={`View ${title}`}>
        {car.image ? (
          <img
            src={car.image}
            alt={`${yearLabel ? `${yearLabel} ` : ''}${title} at Breeze CarDealership`}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            loading="lazy"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#5E646C]">Photo unavailable</span>
        )}
        {featured && (
          <span className="absolute left-3 top-3 rounded-full bg-[#C8F542] px-2.5 py-1 text-[10px] font-bold text-[#0B0D0F] shadow">Featured</span>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-black px-2.5 py-1 text-xs font-bold text-white shadow">{priceLabel}</span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5E646C]">{car.make || 'Breeze CarDealership'}</p>
        <Link to={`/cars/${car.id}`} className="mt-1 block">
          <h3 className="text-[15px] font-bold leading-snug tracking-tight text-[#0B0D0F] group-hover:text-black">{title}</h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5E646C]">{description}</p>
        <p className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0B0D0F]"><span className="h-1.5 w-1.5 rounded-full bg-[#C8F542] ring-1 ring-black/10" />{statusLabel} · Gweru</p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[11px] font-medium text-[#5E646C]">
          {yearLabel && <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{yearLabel}</span>}
          <span className="inline-flex items-center gap-1.5"><Gauge className="h-3.5 w-3.5" />{formatMileage(car.mileage)}</span>
          {car.fuel && <span className="inline-flex items-center gap-1.5"><Fuel className="h-3.5 w-3.5" />{car.fuel}</span>}
        </div>

        <div className="mt-auto pt-4">
          <div className="grid grid-cols-2 gap-2">
            <a href={`tel:${PHONE_INTERNATIONAL}`} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/10 bg-white py-2 text-xs font-semibold text-[#0B0D0F] transition-colors hover:bg-[#F5F5F2]">
              <Phone className="h-3.5 w-3.5" /> Call now
            </a>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#25D366] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1DA851]">
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          </div>
          <a href={callbackHref} target="_blank" rel="noopener noreferrer" className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#F3F4F6] py-2 text-xs font-semibold text-[#374151] transition-colors hover:bg-[#E5E7EB]">
            <PhoneCall className="h-3.5 w-3.5" /> Request callback
          </a>
        </div>
      </div>
    </article>
  );
}
