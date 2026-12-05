import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Gauge, Fuel, Settings2 } from 'lucide-react';
import { getCachedCars, setCachedCars } from '../utils/carsCache';
import { getPrerenderData } from '../utils/prerenderData';

function normalizeCars(data) {
  return data.map((car) => ({
    id: car.id || car._id,
    make: car.make || car.title?.split(' ')[0] || 'UNKNOWN',
    model: car.model || car.title?.split(' ').slice(1).join(' ') || 'MODEL',
    price: Number(car.price) || 0,
    year: car.year && car.year !== 0 && car.year !== '0' ? String(car.year) : 'N/A',
    mileage: car.mileage || 'N/A',
    transmission: car.transmission || 'Automatic',
    fuel: car.fuel || 'Petrol',
    image:
      car.image || car.imageUrl || car.images?.[0] || car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || '',
    description: car.description || '',
  }));
}

export default function HeroCard() {
  const prerenderCars = getPrerenderData()?.cars;
  const hasPrerenderData = Array.isArray(prerenderCars);
  const [cars, setCars] = useState(() => (hasPrerenderData ? normalizeCars(prerenderCars) : []));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(!hasPrerenderData);
  const navigate = useNavigate();

  useEffect(() => {
    if (!hasPrerenderData) {
      const cached = getCachedCars();
      if (cached) { setCars(cached); setLoading(false); return; }
    }
    fetch('https://smart-ar-backend.onrender.com/api/cars')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const normalized = normalizeCars(data);
          setCars(normalized);
          try { setCachedCars(normalized); } catch { /* cache unavailable */ }
        }
      })
      .catch((err) => console.error('Error fetching cars:', err))
      .finally(() => setLoading(false));
  }, [hasPrerenderData]);

  useEffect(() => {
    if (cars.length <= 1) return;
    const interval = setInterval(() => setCurrentIndex((p) => (p + 1) % cars.length), 5000);
    return () => clearInterval(interval);
  }, [cars.length]);

  const nextSlide = () => setCurrentIndex((p) => (p + 1) % cars.length);
  const prevSlide = () => setCurrentIndex((p) => (p - 1 + cars.length) % cars.length);

  const getCarImage = (car) => car.image || car.imageUrl || car.images?.[0] || car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || '';

  if (!loading && cars.length > 0) {
    const activeCar = cars[currentIndex];
    return (
      <section className="relative bg-[#0B0D0F] text-white overflow-hidden">
        <div className="absolute inset-0">
          {cars.map((car, idx) => {
            const imgUrl = getCarImage(car);
            return (
              <div key={car.id || idx} className={`absolute inset-0 transition-opacity duration-1000 ${idx === currentIndex ? 'opacity-100' : 'opacity-0'}`}>
                {imgUrl ? <img src={imgUrl} alt={`${car.make} ${car.model}`} className="w-full h-full object-cover scale-[1.02]" /> : <div className="w-full h-full bg-[#161A1E]" />}
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F] via-[#0B0D0F]/70 to-[#0B0D0F]/20" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-transparent to-[#0B0D0F]/30" />
              </div>
            );
          })}
        </div>

        <div className="relative max-w-[1400px] mx-auto px-5 md:px-8 min-h-[88vh] flex flex-col justify-end pb-10 md:pb-14 pt-28">
          <div className="max-w-3xl animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold tracking-wide text-white/90 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#C8F542] animate-pulse" />
              Fresh arrival · {currentIndex + 1} / {cars.length}
            </div>
            <p className="text-[#C8F542] font-semibold tracking-[0.2em] uppercase text-xs md:text-sm mb-4">Premium inventory in Harare</p>
            <h1 className="text-[clamp(2.8rem,8vw,7rem)] font-extrabold leading-[0.92] tracking-tight">
              {activeCar.make}
              <span className="block text-white/65">{activeCar.model}</span>
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm md:text-base text-white/75">
              <span className="text-white font-bold text-2xl md:text-3xl tracking-tight">${activeCar.price ? Number(activeCar.price).toLocaleString() : '0'}</span>
              <span className="w-1 h-1 rounded-full bg-white/30 hidden sm:block" />
              <span className="inline-flex items-center gap-2"><Gauge className="w-4 h-4 text-[#C8F542]" />{activeCar.mileage === 'N/A' ? 'Mileage on request' : `${Number(activeCar.mileage).toLocaleString()} km`}</span>
              <span className="inline-flex items-center gap-2"><Settings2 className="w-4 h-4 text-[#C8F542]" />{activeCar.transmission}</span>
              <span className="inline-flex items-center gap-2"><Fuel className="w-4 h-4 text-[#C8F542]" />{activeCar.fuel}</span>
            </div>
            {activeCar.description && <p className="mt-5 text-white/60 max-w-xl text-sm md:text-base leading-relaxed line-clamp-2">{activeCar.description}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/cars/${activeCar.id || activeCar._id}`} className="inline-flex items-center gap-2 bg-[#C8F542] text-[#0B0D0F] px-7 py-4 rounded-full font-bold text-sm hover:bg-[#d7fb6a] transition-colors">
                View this car <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link to="/cars" className="inline-flex items-center gap-2 bg-white/10 text-white px-7 py-4 rounded-full font-semibold text-sm border border-white/15 hover:bg-white/15 backdrop-blur-md transition-colors">
                Explore all inventory <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="mt-12 flex items-end justify-between gap-6">
            <div className="flex gap-2">
              {cars.map((_, idx) => (
                <button key={idx} onClick={() => setCurrentIndex(idx)} aria-label={`Go to slide ${idx + 1}`} className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-12 bg-[#C8F542]' : 'w-6 bg-white/30 hover:bg-white/60'}`} />
              ))}
            </div>
            {cars.length > 1 && (
              <div className="flex gap-2">
                <button onClick={prevSlide} aria-label="Previous" className="w-12 h-12 rounded-full border border-white/20 bg-white/5 hover:bg-white hover:text-[#0B0D0F] transition-all flex items-center justify-center backdrop-blur-md"><ChevronLeft className="w-5 h-5" /></button>
                <button onClick={nextSlide} aria-label="Next" className="w-12 h-12 rounded-full border border-white/20 bg-white/5 hover:bg-white hover:text-[#0B0D0F] transition-all flex items-center justify-center backdrop-blur-md"><ChevronRight className="w-5 h-5" /></button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative bg-[#0B0D0F] text-white overflow-hidden min-h-[88vh] flex items-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,245,66,0.18),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(255,255,255,0.08),transparent_40%)]" />
      <div className="absolute inset-0 opacity-[0.15]" style={{backgroundImage:'linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)',backgroundSize:'72px 72px'}} />
      <div className="relative max-w-[1400px] mx-auto px-5 md:px-8 py-28 grid lg:grid-cols-12 gap-12 items-center w-full">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 text-[#C8F542] font-semibold tracking-[0.22em] uppercase text-xs mb-6"><span className="w-8 h-px bg-[#C8F542]" />Breeze CarSale Zimbabwe</p>
          <h1 className="text-[clamp(3rem,8.5vw,7.5rem)] font-extrabold leading-[0.9] tracking-tight">
            Drive something
            <span className="block text-white/55">extraordinary.</span>
          </h1>
          <p className="mt-7 text-lg text-white/65 max-w-xl leading-relaxed">A curated marketplace for pre-owned and new vehicles. Transparent pricing, direct conversations, and a buying experience that feels effortless.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button onClick={() => navigate('/cars')} className="inline-flex items-center gap-2 bg-[#C8F542] text-[#0B0D0F] px-7 py-4 rounded-full font-bold text-sm hover:bg-[#d7fb6a] transition-colors">
              Find your next car <ArrowRight className="w-4 h-4" />
            </button>
            <Link to="/sell" className="inline-flex items-center gap-2 bg-white/8 text-white px-7 py-4 rounded-full font-semibold text-sm border border-white/15 hover:bg-white/12 transition-colors">
              Sell your car
            </Link>
          </div>
          <div className="mt-14 grid grid-cols-3 gap-6 max-w-lg">
            {[['Curated', 'Hand-picked vehicles'], ['Transparent', 'Clear pricing'], ['Direct', 'Talk to our team']].map(([v, l]) => (
              <div key={v}><div className="text-white font-bold text-lg">{v}</div><div className="text-white/45 text-sm mt-1">{l}</div></div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 relative">
          <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
            <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200" alt="Premium car" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/60 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-4 flex items-center justify-between">
              <div><div className="text-xs text-white/60 uppercase tracking-wider font-semibold">Your next drive</div><div className="text-white font-bold mt-0.5">Starts at Breeze</div></div>
              <div className="w-11 h-11 rounded-full bg-[#C8F542] text-[#0B0D0F] flex items-center justify-center"><ArrowUpRight className="w-5 h-5" /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
