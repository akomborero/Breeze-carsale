import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Gauge, Fuel, Settings2 } from 'lucide-react';
import { clearCachedCars, getCachedCars, setCachedCars } from '../utils/carsCache';
import { getPrerenderData } from '../utils/prerenderData';
import { normalizeImageUrl } from '../utils/imageUrl';

function SearchBar({ cars, listingType, onSearch }) {
  const [miles, setMiles] = useState('');
  const [model, setModel] = useState('');
  const [price, setPrice] = useState('');
  const makes = [...new Set(cars.map((car) => car.make).filter(Boolean))];
  const selectClass = 'flex-1 min-w-[130px] appearance-none bg-transparent px-5 py-3.5 text-sm font-bold text-[#0B0D0F] outline-none cursor-pointer placeholder:text-[#5E646C] focus:text-[#0B0D0F]';

  return (
    <div className="mt-5 flex flex-col md:flex-row items-stretch bg-[#F5F5F2]/95 backdrop-blur-md rounded-2xl p-2 gap-2 max-w-3xl mx-auto border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.35)] text-[#0B0D0F]">
      <select value={miles} onChange={(e) => setMiles(e.target.value)} className={selectClass} aria-label="Maximum mileage">
        <option value="">Any Miles</option>
        <option value="30000">Under 30,000 km</option>
        <option value="60000">Under 60,000 km</option>
        <option value="100000">Under 100,000 km</option>
      </select>
      <select value={model} onChange={(e) => setModel(e.target.value)} className={selectClass} aria-label="Make or model">
        <option value="">Any Models</option>
        {makes.map((make) => <option key={make} value={make}>{make}</option>)}
      </select>
      <select value={price} onChange={(e) => setPrice(e.target.value)} className={selectClass} aria-label="Maximum price">
        <option value="">All Prices</option>
        <option value="15000">Under $15,000</option>
        <option value="30000">Under $30,000</option>
        <option value="50000">Under $50,000</option>
      </select>
      <button onClick={() => onSearch({ miles, model, price, listingType })} className="md:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#C8F542] text-[#0B0D0F] text-sm font-extrabold shadow-[0_8px_24px_rgba(200,245,66,0.25)] hover:bg-[#d7fb6a] transition-colors">
        Search Cars
      </button>
    </div>
  );
}

// Cinematic mountain-road backdrop — luxury car driving through a dramatic landscape.
const HERO_BACKDROP = 'https://images.pexels.com/photos/12040995/pexels-photo-12040995.jpeg?auto=compress&cs=tinysrgb&w=2400';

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
    image: normalizeImageUrl(car.image || car.imageUrl || car.images?.[0] || car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || ''),
    description: car.description || '',
  }));
}

export default function HeroCard() {
  const prerenderCars = getPrerenderData()?.cars;
  const hasPrerenderData = Array.isArray(prerenderCars);
  const [cars, setCars] = useState(() => (hasPrerenderData ? normalizeCars(prerenderCars) : []));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(!hasPrerenderData);
  const [listingType, setListingType] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    // Cache is only a placeholder — always verify against the database.
    if (!hasPrerenderData) {
      const cached = getCachedCars();
      if (cached) setCars(cached);
    }
    fetch('https://breeze-carsale.onrender.com/api/cars')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const normalized = normalizeCars(data);
          setCars(normalized);
          try { setCachedCars(normalized); } catch { /* cache unavailable */ }
        } else {
          // Database has no cars — show none (fallback hero), drop stale cache.
          setCars([]);
          try { clearCachedCars(); } catch { /* cache unavailable */ }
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

  const handleSearch = ({ miles, model, price, listingType: condition }) => {
    const params = new URLSearchParams();
    if (miles) params.set('maxMileage', miles);
    if (model) params.set('make', model);
    if (price) params.set('maxPrice', price);
    if (condition === 'New') params.set('condition', 'new');
    if (condition === 'Used') params.set('condition', 'used');
    const query = params.toString();
    navigate(query ? `/cars?${query}` : '/cars');
  };

  if (!loading && cars.length > 0) {
    const activeCar = cars[currentIndex];
    return (
      <section className="relative bg-[#0B0D0F] text-white overflow-hidden">
        <div className="absolute inset-0">
          {cars.map((car, idx) => (
              <div key={car.id || idx} className={`absolute inset-0 transition-opacity duration-1000 ${idx === currentIndex ? 'opacity-100' : 'opacity-0'}`}>
                <img src={HERO_BACKDROP} alt="Luxury car on a scenic mountain road" className="w-full h-full object-cover object-center scale-[1.02] brightness-110 saturate-105" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F]/85 via-[#0B0D0F]/35 to-[#0B0D0F]/5" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/80 via-transparent to-[#0B0D0F]/10" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,13,15,0.28),transparent_60%)]" />
              </div>
          ))}
        </div>

        <div className="relative max-w-[1400px] mx-auto px-5 md:px-8 min-h-[92vh] flex flex-col items-center justify-center text-center pt-28 pb-12">
          <div className="animate-fade-up w-full max-w-4xl">
            <p className="text-[#C8F542] font-semibold tracking-[0.2em] uppercase text-xs md:text-sm mb-5">Find cars for sale in and near you</p>
            <h1 className="text-[clamp(2.8rem,7vw,6rem)] font-extrabold leading-[0.95] tracking-tight">Find Your Perfect Car</h1>

            <div className="mt-8 inline-flex items-center gap-1 bg-white/10 border border-white/10 rounded-full p-1 backdrop-blur-md">
              {['All', 'New', 'Used'].map((type) => (
                <button key={type} onClick={() => setListingType(type)} className={`px-6 py-2 rounded-full text-xs font-bold transition-all ${listingType === type ? 'bg-white text-[#0B0D0F]' : 'text-white/70 hover:text-white'}`}>{type}</button>
              ))}
            </div>

            <SearchBar cars={cars} listingType={listingType} onSearch={handleSearch} />
          </div>

          <div className="mt-auto w-full pt-16 flex flex-col md:flex-row md:items-end justify-between gap-6 text-left">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold text-white/90 mb-5">
                <span className="w-2 h-2 rounded-full bg-[#C8F542] animate-pulse" /> Featured · {currentIndex + 1} / {cars.length}
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">{activeCar.make} <span className="text-white/60">{activeCar.model}</span></h2>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-white/75">
                <span className="text-white font-bold text-xl">${activeCar.price ? Number(activeCar.price).toLocaleString() : '0'}</span>
                <span className="w-1 h-1 rounded-full bg-white/30 hidden sm:block" />
                <span className="inline-flex items-center gap-2"><Gauge className="w-4 h-4 text-[#C8F542]" />{activeCar.mileage === 'N/A' ? 'Mileage on request' : `${Number(activeCar.mileage).toLocaleString()} km`}</span>
                <span className="inline-flex items-center gap-2"><Settings2 className="w-4 h-4 text-[#C8F542]" />{activeCar.transmission}</span>
                <span className="inline-flex items-center gap-2"><Fuel className="w-4 h-4 text-[#C8F542]" />{activeCar.fuel}</span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={`/cars/${activeCar.id || activeCar._id}`} className="inline-flex items-center gap-2 bg-[#C8F542] text-[#0B0D0F] px-7 py-4 rounded-full font-bold text-sm hover:bg-[#d7fb6a] transition-colors">View this car <ArrowUpRight className="w-4 h-4" /></Link>
                <Link to="/cars" className="inline-flex items-center gap-2 bg-white/10 text-white px-7 py-4 rounded-full font-semibold text-sm border border-white/15 hover:bg-white/15 backdrop-blur-md transition-colors">Explore all inventory <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </div>
            <div className="flex gap-2 self-center md:self-end">
              <button onClick={prevSlide} aria-label="Previous" className="w-12 h-12 rounded-full border border-white/20 bg-white/5 hover:bg-white hover:text-[#0B0D0F] transition-all flex items-center justify-center backdrop-blur-md"><ChevronLeft className="w-5 h-5" /></button>
              <button onClick={nextSlide} aria-label="Next" className="w-12 h-12 rounded-full border border-white/20 bg-white/5 hover:bg-white hover:text-[#0B0D0F] transition-all flex items-center justify-center backdrop-blur-md"><ChevronRight className="w-5 h-5" /></button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative bg-[#0B0D0F] text-white overflow-hidden min-h-[92vh] flex items-center">
      <img src={HERO_BACKDROP} alt="Luxury car on a scenic mountain road" className="absolute inset-0 w-full h-full object-cover brightness-110 saturate-105" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F]/85 via-[#0B0D0F]/35 to-[#0B0D0F]/5" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/80 via-transparent to-[#0B0D0F]/10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(11,13,15,0.28),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,245,66,0.08),transparent_45%)]" />
      <div className="absolute inset-0 opacity-[0.15]" style={{backgroundImage:'linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)',backgroundSize:'72px 72px'}} />
      <div className="relative max-w-[1400px] mx-auto px-5 md:px-8 py-28 w-full text-center">
        <p className="text-[#C8F542] font-semibold tracking-[0.22em] uppercase text-xs mb-5">Find cars for sale in and near you</p>
        <h1 className="text-[clamp(3rem,8.5vw,7.5rem)] font-extrabold leading-[0.9] tracking-tight">Find Your Perfect Car</h1>
        <SearchBar cars={cars} listingType={listingType} onSearch={handleSearch} />
        <p className="mt-8 text-lg text-white/65 max-w-xl mx-auto leading-relaxed">A curated marketplace for pre-owned and new vehicles in Zimbabwe. Transparent pricing and a buying experience that feels effortless.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate('/cars')} className="inline-flex items-center gap-2 bg-[#C8F542] text-[#0B0D0F] px-7 py-4 rounded-full font-bold text-sm hover:bg-[#d7fb6a] transition-colors">Find your next car <ArrowRight className="w-4 h-4" /></button>
          <Link to="/sell" className="inline-flex items-center gap-2 bg-white/8 text-white px-7 py-4 rounded-full font-semibold text-sm border border-white/15 hover:bg-white/12 transition-colors">Sell your car</Link>
        </div>
      </div>
    </section>
  );
}
