import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, Search, SlidersHorizontal, Gauge, Settings2, Fuel, ArrowUpRight, MessageCircle } from 'lucide-react';
import Seo from '../Seo';
import PageHero from '../PageHero';
import { getCachedCars, setCachedCars, clearCachedCars } from '../../utils/carsCache';
import { getPrerenderData } from '../../utils/prerenderData';
import { normalizeImageUrl } from '../../utils/imageUrl';
import { breadcrumbSchema } from '../../utils/seoData';

const filterClass = 'w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm font-semibold text-[#0B0D0F] outline-none transition-all focus:border-[#0B0D0F] focus:ring-4 focus:ring-[#C8F542]/15';

function normalizeCars(data) {
  return data.map((car) => {
    const primaryImg =
      car.image || car.imageUrl || car.images?.[0] ||
      car.car_images?.find((img) => img.is_primary)?.image_url ||
      car.car_images?.[0]?.image_url || '';
    return {
      id: car.id || car._id,
      make: car.make || car.title?.split(' ')[0] || 'Vehicle',
      model: car.model || car.title?.split(' ').slice(1).join(' ') || '',
      price: Number(car.price) || 0,
      year: car.year && car.year !== 0 && car.year !== '0' ? String(car.year) : 'N/A',
      mileage: car.mileage || 'N/A',
      transmission: car.transmission || 'Automatic',
      fuel: car.fuel || 'Petrol',
      image: normalizeImageUrl(primaryImg),
    };
  });
}

export default function CarsForSale() {
  const prerenderCars = getPrerenderData()?.cars;
  const hasPrerenderData = Array.isArray(prerenderCars);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [cars, setCars] = useState(() => (hasPrerenderData ? normalizeCars(prerenderCars) : []));
  const [loading, setLoading] = useState(!hasPrerenderData);
  const [apiError, setApiError] = useState('');

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedMake, setSelectedMake] = useState(searchParams.get('make') || 'All');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '50000');
  const [maxMileage, setMaxMileage] = useState(searchParams.get('maxMileage') || '');
  const [condition, setCondition] = useState(searchParams.get('condition') || 'all');

  useEffect(() => {
    if (!hasPrerenderData) {
      const cached = getCachedCars();
      if (cached) { setCars(cached); setLoading(false); return; }
    }
    fetch('https://breeze-carsale.onrender.com/api/cars')
      .then((res) => { if (!res.ok) throw new Error('Inventory request failed'); return res.json(); })
      .then((data) => {
        setApiError('');
        if (Array.isArray(data) && data.length > 0) {
          const formatted = normalizeCars(data);
          setCars(formatted);
          setCachedCars(formatted);
        } else { setCars([]); }
      })
      .catch((err) => {
        console.error('Error fetching cars:', err);
        setApiError('We could not load the current inventory. Please try again or contact us directly.');
        setCars([]);
      })
      .finally(() => setLoading(false));
  }, [hasPrerenderData]);

  const availableMakes = ['All', ...new Set(cars.map((car) => car.make))].filter(Boolean);
  const whatsappHref = `https://wa.me/263771716547?text=${encodeURIComponent('Hello, I would like to enquire about the vehicles currently available.')}`;

  const filteredCars = cars.filter((car) => {
    const fullTitle = `${car.make} ${car.model}`.toLowerCase();
    const matchesSearch = fullTitle.includes(searchQuery.toLowerCase());
    const matchesMake = selectedMake === 'All' || car.make.toLowerCase() === selectedMake.toLowerCase();
    const matchesPrice = car.price <= Number(maxPrice);
    const matchesMileage = !maxMileage || (Number(car.mileage) || 0) <= Number(maxMileage);
    const carYear = Number(car.year);
    const matchesCondition = condition === 'all' || (condition === 'new' ? carYear >= 2023 : !carYear || carYear < 2023);
    return matchesSearch && matchesMake && matchesPrice && matchesMileage && matchesCondition;
  });

  const resetFilters = () => {
    setSearchQuery(''); setSelectedMake('All'); setMaxPrice('50000');
    setMaxMileage(''); setCondition('all'); setApiError('');
    clearCachedCars();
    navigate('/cars', { replace: true });
  };

  return (
    <div className="bg-[#F5F5F2] text-[#0B0D0F]">
      <Seo
        title="Cars For Sale — Breeze CarDealership"
        description="Browse vehicles currently listed by Breeze CarDealership in Gweru, Zimbabwe. Contact our team to confirm availability, specifications and next steps."
        url="/cars"
        schema={breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Cars for Sale', url: '/cars' }])}
      />

      <PageHero
        eyebrow="Inventory"
        title={<>Find your <span className="text-[#5E646C]">next car.</span></>}
        description="Browse the vehicles currently listed by Breeze CarDealership in Gweru. Clear details, direct enquiries, and a team that will help you decide."
        items={[{ name: 'Home', url: '/' }, { name: 'Cars for Sale', url: '/cars' }]}
        actions={
          <Link to="/sell" className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-6 py-3.5 text-sm font-bold hover:bg-[#1a1f24] transition-colors">
            Sell your car <ArrowUpRight className="w-4 h-4" />
          </Link>
        }
      />

      <section className="px-5 md:px-8 pb-20 md:pb-28">
        <div className="max-w-[1400px] mx-auto grid lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 lg:sticky lg:top-28 bg-white border border-black/5 rounded-[1.75rem] p-6 space-y-6 shadow-[0_1px_2px_rgba(11,13,15,0.02)]">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-tight"><SlidersHorizontal className="w-4 h-4" /> Filters</h2>
              <button onClick={resetFilters} className="text-xs font-bold text-[#5E646C] hover:text-[#0B0D0F] transition-colors">Reset all</button>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E646C]">Search</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5E646C]" />
                <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Make or model..." className={`${filterClass} pl-11`} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E646C]">Make</label>
              <select value={selectedMake} onChange={(e) => setSelectedMake(e.target.value)} className={filterClass}>
                {availableMakes.map((make) => <option key={make} value={make}>{make === 'All' ? 'All makes' : make}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E646C]">Maximum mileage</label>
              <select value={maxMileage} onChange={(e) => setMaxMileage(e.target.value)} className={filterClass}>
                <option value="">Any mileage</option>
                <option value="30000">Under 30,000 km</option>
                <option value="60000">Under 60,000 km</option>
                <option value="100000">Under 100,000 km</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E646C]">Condition</label>
              <select value={condition} onChange={(e) => setCondition(e.target.value)} className={filterClass}>
                <option value="all">All vehicles</option>
                <option value="new">Newer (2023+)</option>
                <option value="used">Pre-owned</option>
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E646C]">Max price</label>
                <span className="text-sm font-extrabold text-[#0B0D0F]">${Number(maxPrice).toLocaleString()}</span>
              </div>
              <input type="range" min="1000" max="100000" step="1000" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-full accent-[#0B0D0F] cursor-pointer" />
            </div>

            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full rounded-2xl bg-[#C8F542] px-4 py-3.5 text-sm font-bold text-[#0B0D0F] hover:bg-[#d7fb6a] transition-colors">
              <MessageCircle className="w-4 h-4" /> Ask our team
            </a>
          </aside>

          <div className="lg:col-span-9 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-2">Available now</p>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">The showroom</h2>
              </div>
              <span className="text-sm font-semibold text-[#5E646C]">{filteredCars.length} vehicle{filteredCars.length !== 1 ? 's' : ''} found</span>
            </div>

            {loading ? (
              <div className="bg-white border border-black/5 rounded-[2rem] py-24 flex flex-col items-center justify-center gap-3 text-[#5E646C] font-semibold text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-[#0B0D0F]" /> Loading live inventory...
              </div>
            ) : apiError || cars.length === 0 || filteredCars.length === 0 ? (
              <div className="bg-white border border-black/5 rounded-[2rem] py-20 px-8 text-center">
                <p className="text-xl font-extrabold tracking-tight text-[#0B0D0F]">
                  {apiError ? 'Inventory is temporarily unavailable.' : cars.length === 0 ? 'No vehicles listed right now.' : 'No vehicles match your filters.'}
                </p>
                <p className="mt-2 text-sm text-[#5E646C]">{apiError || cars.length === 0 ? 'Contact our team to ask about upcoming stock or a specific vehicle.' : 'Try adjusting your filters or clearing the search.'}</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  {(apiError || cars.length === 0) ? (
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-6 py-3.5 text-sm font-bold">Chat on WhatsApp</a>
                  ) : (
                    <button onClick={resetFilters} className="rounded-full bg-[#0B0D0F] text-white px-6 py-3.5 text-sm font-bold">Clear filters</button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredCars.map((car) => (
                  <Link key={car.id} to={`/cars/${car.id}`} className="group bg-white border border-black/5 rounded-[1.75rem] overflow-hidden hover:shadow-[0_24px_70px_rgba(11,13,15,0.1)] hover:-translate-y-1 transition-all duration-300 flex flex-col">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#ECEEE9]">
                      {car.image ? (
                        <img src={car.image} alt={`${car.year !== 'N/A' ? `${car.year} ` : ''}${car.make} ${car.model} at Breeze CarDealership`} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#5E646C] text-sm font-semibold">Photo unavailable</div>
                      )}
                      {car.year && car.year !== 'N/A' && <span className="absolute top-4 left-4 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-[11px] font-bold">{car.year}</span>}
                      <span className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-[#0B0D0F] text-white flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all"><ArrowUpRight className="w-4 h-4" /></span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5E646C]">{car.make}</p>
                      <h3 className="mt-1 text-xl font-extrabold tracking-tight text-[#0B0D0F]">{car.model}</h3>
                      <div className="mt-5 grid grid-cols-3 gap-2">
                        <span className="flex flex-col items-center gap-1 rounded-xl bg-[#F5F5F2] py-3 text-[10px] font-semibold text-[#5E646C]"><Gauge className="w-4 h-4" />{car.mileage === 'N/A' ? 'N/A' : typeof car.mileage === 'number' ? `${car.mileage.toLocaleString()}` : car.mileage}</span>
                        <span className="flex flex-col items-center gap-1 rounded-xl bg-[#F5F5F2] py-3 text-[10px] font-semibold text-[#5E646C]"><Settings2 className="w-4 h-4" />{car.transmission}</span>
                        <span className="flex flex-col items-center gap-1 rounded-xl bg-[#F5F5F2] py-3 text-[10px] font-semibold text-[#5E646C]"><Fuel className="w-4 h-4" />{car.fuel}</span>
                      </div>
                      <div className="mt-auto pt-6 flex items-end justify-between">
                        <div><span className="block text-[10px] font-bold uppercase tracking-widest text-[#5E646C]">Price</span><span className="text-2xl font-extrabold tracking-tight">${car.price.toLocaleString()}</span></div>
                        <span className="text-xs font-bold text-[#5E646C] group-hover:text-[#0B0D0F] transition-colors">View details</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
