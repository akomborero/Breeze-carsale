import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import { getCachedCars, setCachedCars } from '../utils/carsCache';
import { getPrerenderData } from '../utils/prerenderData';

function formatCars(data) {
  return data.map((car) => ({
    id: car.id,
    title: `${car.make || ''} ${car.model || ''}`.trim() || 'UNTITLED CAR',
    price: car.price ? `$${Number(car.price).toLocaleString()}` : '$0',
    year: car.year && car.year !== 0 && car.year !== '0' ? car.year : 'N/A',
    image:
      car.image || car.imageUrl || car.images?.[0] ||
      car.car_images?.find((img) => img.is_primary)?.image_url ||
      car.car_images?.[0]?.image_url || '',
    mileage: car.mileage || '',
    transmission: car.transmission || '',
  }));
}

export default function FeaturedStock() {
  const prerenderCars = getPrerenderData()?.cars;
  const hasPrerenderData = Array.isArray(prerenderCars);
  const [cars, setCars] = useState(() => (hasPrerenderData ? formatCars(prerenderCars) : []));
  const [loading, setLoading] = useState(!hasPrerenderData);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!hasPrerenderData) {
      const cached = getCachedCars();
      if (cached) { setCars(formatCars(cached)); setLoading(false); return; }
    }
    fetch('https://smart-ar-backend.onrender.com/api/cars')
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
            image: car.image || car.imageUrl || car.images?.[0] || car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || '',
          }));
          try { setCachedCars(normalized); } catch { /* cache unavailable */ }
          setCars(formatCars(normalized));
        } else { setCars([]); }
      })
      .catch((err) => { console.error('Error fetching cars:', err); setError('Unable to connect to live inventory.'); setCars([]); })
      .finally(() => setLoading(false));
  }, [hasPrerenderData]);

  const whatsappHref = `https://wa.me/263784532889?text=${encodeURIComponent('Hello, I would like to enquire about the vehicles currently available.')}`;

  return (
    <section className="bg-[#F5F5F2] py-20 md:py-28 px-5 md:px-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-4">Featured inventory</p>
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[0.95] text-[#0B0D0F]">
              Ready when
              <span className="block text-[#5E646C]">you are.</span>
            </h2>
          </div>
          <Link to="/cars" className="inline-flex items-center gap-2 self-start md:self-auto bg-[#0B0D0F] text-white px-6 py-3.5 rounded-full font-semibold text-sm hover:bg-[#1a1f24] transition-colors">
            View all cars <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="py-24 flex items-center justify-center text-[#5E646C] font-semibold text-sm gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-[#0B0D0F]" /> Loading live inventory...
          </div>
        ) : error ? (
          <div className="bg-white border border-black/5 rounded-[2rem] py-16 px-6 text-center">
            <p className="text-[#0B0D0F] font-bold text-lg">{error}</p>
            <p className="text-sm text-[#5E646C] mt-2 mb-6">Contact our team directly to ask about available vehicles.</p>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#C8F542] text-[#0B0D0F] font-bold text-sm px-7 py-3.5 rounded-full hover:bg-[#d7fb6a] transition-colors">Chat on WhatsApp</a>
          </div>
        ) : cars.length === 0 ? (
          <div className="bg-white border border-black/5 rounded-[2rem] py-16 px-6 text-center">
            <p className="text-[#0B0D0F] font-bold text-lg">No vehicles currently available.</p>
            <p className="text-sm text-[#5E646C] mt-2 mb-6">Contact our team to ask about upcoming stock or a specific vehicle.</p>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#C8F542] text-[#0B0D0F] font-bold text-sm px-7 py-3.5 rounded-full hover:bg-[#d7fb6a] transition-colors">Chat on WhatsApp</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cars.map((car) => (
              <Link key={car.id} to={`/cars/${car.id}`} className="group bg-white border border-black/5 rounded-[1.75rem] overflow-hidden hover:shadow-[0_24px_70px_rgba(11,13,15,0.1)] hover:-translate-y-1 transition-all duration-300">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#ECEEE9]">
                  {car.image ? (
                    <img src={car.image} alt={car.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#5E646C] font-semibold text-sm">No image</div>
                  )}
                  <div className="absolute top-3 left-3 flex gap-2">
                    {car.year && car.year !== 'N/A' && <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur text-[#0B0D0F] text-[11px] font-bold">{car.year}</span>}
                  </div>
                  <div className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#0B0D0F] text-white flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-[#0B0D0F] tracking-tight truncate text-[1.05rem]">{car.title}</h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#5E646C] font-medium">
                    {car.transmission && <span>{car.transmission}</span>}
                    {car.transmission && car.mileage && car.mileage !== 'N/A' && <span className="w-1 h-1 rounded-full bg-[#0B0D0F]/20" />}
                    {car.mileage && car.mileage !== 'N/A' && <span>{Number(car.mileage).toLocaleString()} km</span>}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-xl font-extrabold tracking-tight text-[#0B0D0F]">{car.price}</div>
                    <span className="text-xs font-semibold text-[#5E646C] group-hover:text-[#0B0D0F] transition-colors">View details</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
