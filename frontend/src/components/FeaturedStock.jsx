import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Loader2, Gauge, Fuel, Settings2 } from 'lucide-react';
import { getCachedCars, setCachedCars } from '../utils/carsCache';
import { getPrerenderData } from '../utils/prerenderData';
import { normalizeImageUrl } from '../utils/imageUrl';

const TABS = ['In Stock', 'New Cars', 'Used Cars'];

function formatCars(data) {
  return data.map((car) => ({
    id: car.id,
    title: `${car.make || ''} ${car.model || ''}`.trim() || 'UNTITLED CAR',
    price: car.price ? `$${Number(car.price).toLocaleString()}` : '$0',
    priceValue: Number(car.price) || 0,
    year: car.year && car.year !== 0 && car.year !== '0' ? car.year : 'N/A',
    image: normalizeImageUrl(car.image || car.imageUrl || car.images?.[0] || car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || ''),
    mileage: car.mileage || '',
    transmission: car.transmission || '',
    fuel: car.fuel || '',
    description: car.description || '',
  }));
}

function badgeFor(car, index) {
  if (index === 0) return { label: 'Great Price', cls: 'bg-emerald-500 text-white' };
  if (String(car.mileage) !== '' && Number(car.mileage) < 30000) return { label: 'Low Mileage', cls: 'bg-blue-600 text-white' };
  if (String(car.year) !== 'N/A' && Number(car.year) >= 2023) return { label: 'New Arrival', cls: 'bg-violet-600 text-white' };
  return null;
}

export default function FeaturedStock() {
  const prerenderCars = getPrerenderData()?.cars;
  const hasPrerenderData = Array.isArray(prerenderCars);
  const [cars, setCars] = useState(() => (hasPrerenderData ? formatCars(prerenderCars) : []));
  const [loading, setLoading] = useState(!hasPrerenderData);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const sliderRef = useRef(null);

  useEffect(() => {
    if (!hasPrerenderData) {
      const cached = getCachedCars();
      if (cached) { setCars(formatCars(cached)); setLoading(false); return; }
    }
    fetch('https://breeze-carsale.onrender.com/api/cars')
      .then((res) => { if (!res.ok) throw new Error('Failed to fetch cars from backend'); return res.json(); })
      .then((data) => {
        if (Array.isArray(data)) {
          const normalized = data.map((car) => ({
            id: car.id || car._id,
            make: car.make || car.title?.split(' ')[0] || 'UNKNOWN',
            model: car.model || car.title?.split(' ').slice(1).join(' ') || 'MODEL',
            price: Number(car.price) || 0,
            year: car.year && car.year !== 0 && car.year !== '0' ? String(car.year) : 'N/A',
            mileage: car.mileage || 'N/A',
            transmission: car.transmission || 'Automatic',
            fuel: car.fuel || 'Petrol',
            image: normalizeImageUrl(car.image || car.imageUrl || car.images?.[0] || car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || ''),
          }));
          try { setCachedCars(normalized); } catch { /* cache unavailable */ }
          setCars(formatCars(normalized));
        } else { setCars([]); }
      })
      .catch((err) => { console.error('Error fetching cars:', err); setError('Unable to connect to live inventory.'); setCars([]); })
      .finally(() => setLoading(false));
  }, [hasPrerenderData]);

  const visibleCars = cars.filter((car) => {
    if (activeTab === 'In Stock') return true;
    if (activeTab === 'New Cars') return String(car.year) !== 'N/A' && Number(car.year) >= 2023;
    return String(car.year) === 'N/A' || Number(car.year) < 2023;
  });

  const slide = (direction) => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * (el.clientWidth * 0.8), behavior: 'smooth' });
  };

  const whatsappHref = `https://wa.me/263771716547?text=${encodeURIComponent('Hello, I would like to enquire about the vehicles currently available.')}`;

  return (
    <section className="bg-white py-16 md:py-24 px-5 md:px-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-3">Featured inventory</p>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#0B0D0F] leading-[0.95]">Explore All Vehicles</h2>
          </div>
          <Link to="/cars" className="inline-flex items-center gap-2 self-start md:self-auto text-sm font-bold text-[#0B0D0F] hover:text-[#5E646C] transition-colors">
            View All <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex items-center gap-7 border-b border-black/5 mb-8 overflow-x-auto">
          {TABS.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`relative whitespace-nowrap pb-4 text-sm font-bold transition-colors ${activeTab === tab ? 'text-[#0B0D0F]' : 'text-[#5E646C] hover:text-[#0B0D0F]'}`}>
              {tab}
              {activeTab === tab && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0B0D0F]" />}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 flex items-center justify-center text-[#5E646C] font-semibold text-sm gap-3"><Loader2 className="w-5 h-5 animate-spin text-[#0B0D0F]" /> Loading live inventory...</div>
        ) : error || visibleCars.length === 0 ? (
          <div className="bg-[#F5F5F2] border border-black/5 rounded-[2rem] py-16 px-6 text-center">
            <p className="text-lg font-bold text-[#0B0D0F]">{error || 'No vehicles in this category right now.'}</p>
            <p className="text-sm text-[#5E646C] mt-2 mb-6">Contact our team to ask about available vehicles.</p>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#C8F542] text-[#0B0D0F] font-bold text-sm px-7 py-3.5 rounded-full hover:bg-[#d7fb6a] transition-colors">Chat on WhatsApp</a>
          </div>
        ) : (
          <>
            <div ref={sliderRef} className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {visibleCars.map((car, index) => {
                const badge = badgeFor(car, index);
                return (
                  <Link key={car.id} to={`/cars/${car.id}`} className="group shrink-0 w-[290px] md:w-[320px] snap-start">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#ECEEE9]">
                      {car.image ? <img src={car.image} alt={car.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700" /> : <div className="w-full h-full flex items-center justify-center text-[#5E646C] text-sm font-semibold">No image</div>}
                      {badge && <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold ${badge.cls}`}>{badge.label}</span>}
                    </div>
                    <div className="pt-4">
                      <h3 className="text-base font-bold text-[#0B0D0F] truncate">{car.title}</h3>
                      <p className="mt-1 text-xs text-[#5E646C] truncate">{car.description || `${car.year} · Breeze CarDealership`}</p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#5E646C] font-medium">
                        {car.mileage && <span className="inline-flex items-center gap-1"><Gauge className="w-3.5 h-3.5" />{Number(car.mileage).toLocaleString()} Mi</span>}
                        {car.fuel && <span className="inline-flex items-center gap-1"><Fuel className="w-3.5 h-3.5" />{car.fuel}</span>}
                        {car.transmission && <span className="inline-flex items-center gap-1"><Settings2 className="w-3.5 h-3.5" />{car.transmission}</span>}
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xl font-extrabold tracking-tight text-[#0B0D0F]">{car.price}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2F6BFF] group-hover:gap-2 transition-all">View Details <ArrowUpRight className="w-3.5 h-3.5" /></span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => slide(-1)} aria-label="Previous vehicles" className="w-10 h-10 rounded-full border border-black/10 flex items-center justify-center text-[#0B0D0F] hover:bg-[#0B0D0F] hover:text-white transition-colors"><ChevronLeft className="w-4 h-4" /></button>
              <button onClick={() => slide(1)} aria-label="Next vehicles" className="w-10 h-10 rounded-full border border-black/10 flex items-center justify-center text-[#0B0D0F] hover:bg-[#0B0D0F] hover:text-white transition-colors"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
