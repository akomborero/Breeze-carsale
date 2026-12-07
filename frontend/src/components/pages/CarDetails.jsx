import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, AlertCircle, ArrowUpRight, Gauge, Settings2, Fuel, CalendarDays, MessageCircle, Star, ArrowLeft } from 'lucide-react';
import { getCachedCars } from '../../utils/carsCache';
import { getPrerenderData } from '../../utils/prerenderData';
import { API_BASE_URL, normalizeImageUrl } from '../../utils/imageUrl';
import {
  vehicleTitle, vehicleDescription, vehicleSubject, vehicleImageAlt,
  primaryVehicleImage, vehicleSchema, breadcrumbSchema,
} from '../../utils/seoData';
import Seo from '../Seo';
import PageHero from '../PageHero';

const inputClass = 'w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B0D0F] placeholder-[#5E646C]/60 outline-none transition-all focus:border-[#0B0D0F] focus:ring-4 focus:ring-[#C8F542]/15';

export default function CarDetails() {
  const { id } = useParams();
  const prerenderCar = getPrerenderData()?.car || null;
  const [car, setCar] = useState(prerenderCar);
  const [loading, setLoading] = useState(!prerenderCar);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewSending, setReviewSending] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [formData, setFormData] = useState({ fullName: '', email: '', rating: '5', comment: '' });

  useEffect(() => {
    let isActive = true;

    const fetchCarDetails = async (hasCached) => {
      try {
        setError(null);
        const response = await fetch(`https://breeze-carsale.onrender.com/api/cars/${id}`);
        if (!response.ok) {
          // Deleted from the database — never keep showing a cached copy.
          if (response.status === 404 && isActive) {
            setCar(null);
            setError('This vehicle is no longer available.');
          }
          throw new Error('Vehicle details could not be loaded.');
        }
        const data = await response.json();
        if (isActive) setCar(data);
      } catch (err) {
        console.error('Error fetching car details:', err);
        if (isActive && !hasCached && !prerenderCar) setError(err.message || 'Failed to load car details.');
      } finally {
        if (isActive) setLoading(false);
      }
    };

    if (id) {
      Promise.resolve().then(() => {
        let hasCached = false;
        if (!prerenderCar) {
          try {
            const cached = getCachedCars();
            if (cached) {
              const found = cached.find((c) => String(c.id) === String(id));
              if (found) { hasCached = true; setCar(found); setLoading(false); }
            }
          } catch { /* cache unreadable */ }
        }
        if (!hasCached && !prerenderCar) setLoading(true);
        return hasCached || !!prerenderCar;
      }).then((hasContent) => { if (isActive) fetchCarDetails(hasContent); });
    }

    return () => { isActive = false; };
  }, [id, prerenderCar]);

  useEffect(() => {
    if (!id) return undefined;
    let isActive = true;
    setReviewLoading(true);
    fetch(`${API_BASE_URL}/api/cars/${id}/reviews`)
      .then((res) => res.json())
      .then((data) => { if (isActive) setReviews(Array.isArray(data) ? data : []); })
      .catch((err) => {
        console.error('Error loading reviews:', err);
        if (isActive) setReviewError('Reviews could not be loaded right now.');
      })
      .finally(() => { if (isActive) setReviewLoading(false); });
    return () => { isActive = false; };
  }, [id]);

  const extractImageUrls = (data) => {
    if (!data) return [];
    let rawList = data.car_images || data.images || data.image || data.gallery || [];
    if (typeof rawList === 'string') {
      try { rawList = JSON.parse(rawList); } catch { rawList = [rawList]; }
    }
    if (!Array.isArray(rawList)) rawList = [rawList];
    return rawList
      .map((item) => {
        if (!item) return null;
        let src = typeof item === 'object' ? (item.image_url || item.url || item.path || item.secure_url || '') : item;
        if (typeof src !== 'string' || !src.trim()) return null;
        src = src.trim();
        const normalizedSrc = normalizeImageUrl(src);
        if (normalizedSrc !== src) return normalizedSrc;
        if (src.startsWith('http://') || src.startsWith('https://')) return src;
        if (src.startsWith('data:image')) return src;
        if (/^[A-Za-z0-9+/=]+$/.test(src.substring(0, 100))) return `data:image/png;base64,${src}`;
        return `${API_BASE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
      })
      .filter(Boolean);
  };

  const galleryImages = extractImageUrls(car);
  const activeImage = selectedImage && galleryImages.includes(selectedImage)
    ? selectedImage
    : galleryImages[0] || 'https://placehold.co/1200x900/eceee9/0b0d0f?text=Photo+unavailable';

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.comment) return;
    setReviewSending(true);
    setReviewError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/cars/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, rating: Number(formData.rating) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not publish your review.');
      setReviews((prev) => [data.review, ...prev]);
      setFormData({ fullName: '', email: '', rating: '5', comment: '' });
    } catch (error) {
      setReviewError(error.message || 'Could not publish your review.');
    } finally {
      setReviewSending(false);
    }
  };

  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length).toFixed(1)
    : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F2] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-[#5E646C]" />
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#5E646C]">Loading vehicle details...</span>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-screen bg-[#F5F5F2] flex flex-col items-center justify-center gap-5 px-6 text-center">
        <span className="w-16 h-16 rounded-2xl bg-white border border-black/5 flex items-center justify-center text-red-500"><AlertCircle className="w-7 h-7" /></span>
        <h2 className="text-3xl font-extrabold tracking-tight">Vehicle not found</h2>
        <p className="text-sm text-[#5E646C] max-w-sm">{error || 'The requested vehicle could not be retrieved.'}</p>
        <Link to="/cars" className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-6 py-3.5 text-sm font-bold">Back to inventory <ArrowLeft className="w-4 h-4" /></Link>
      </div>
    );
  }

  const formattedPrice = typeof car.price === 'number' ? `$${car.price.toLocaleString()}` : car.price || 'Contact for price';
  const formattedMileage = typeof car.mileage === 'number' ? `${car.mileage.toLocaleString()} km` : car.mileage || 'On request';
  const whatsappNumber = car.whatsappNumber || '263771716547';
  const whatsappMessage = encodeURIComponent(`Hi, I am interested in the ${car.year || ''} ${car.make} ${car.model} listed for ${formattedPrice} on Breeze CarDealership.`);

  return (
    <div className="bg-[#F5F5F2] text-[#0B0D0F]">
      <Seo
        title={vehicleTitle(car)}
        description={vehicleDescription(car)}
        image={primaryVehicleImage(car)}
        url={`/cars/${car.id || car._id}`}
        schema={[
          breadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Cars for Sale', url: '/cars' },
            { name: vehicleSubject(car) || 'Vehicle Details', url: `/cars/${car.id || car._id}` },
          ]),
          vehicleSchema(car),
        ].filter(Boolean)}
      />

      <PageHero
        eyebrow="Vehicle details"
        title={<>{car.make} <span className="text-[#5E646C]">{car.model}</span></>}
        description={`${car.year || ''} · ${formattedMileage} · ${car.transmission || 'Automatic'}`.replace(/^\s*·\s*/, '')}
        items={[
          { name: 'Home', url: '/' },
          { name: 'Cars for Sale', url: '/cars' },
          { name: vehicleSubject(car) || 'Vehicle', url: `/cars/${car.id || car._id}` },
        ]}
        actions={
          <>
            <Link to="/cars" className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-3 text-sm font-bold hover:bg-black hover:text-white transition-colors"><ArrowLeft className="w-4 h-4" /> Inventory</Link>
            <a href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-6 py-3.5 text-sm font-bold hover:bg-[#1a1f24] transition-colors"><MessageCircle className="w-4 h-4" /> Enquire</a>
          </>
        }
      />

      <section className="px-5 md:px-8 pb-8">
        <div className="max-w-[1400px] mx-auto grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[4/3] rounded-[2rem] overflow-hidden bg-[#ECEEE9] border border-black/5">
              <img src={activeImage} alt={vehicleImageAlt(car)} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/1200x900/eceee9/0b0d0f?text=Photo+unavailable'; }} />
              <span className="absolute top-5 left-5 rounded-full bg-white/90 backdrop-blur px-4 py-2 text-xs font-bold">{galleryImages.length ? `1 / ${galleryImages.length}` : 'Photo unavailable'}</span>
            </div>
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {galleryImages.map((imgUrl, idx) => (
                  <button key={idx} onClick={() => setSelectedImage(imgUrl)} className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${activeImage === imgUrl ? 'border-[#C8F542] scale-[0.97]' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                    <img src={imgUrl} alt={vehicleImageAlt(car, idx)} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-black/5 rounded-[2rem] p-7 md:p-8 shadow-[0_1px_2px_rgba(11,13,15,0.02)]">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E646C]">Asking price</p>
                  <p className="mt-2 text-4xl font-extrabold tracking-tight">{formattedPrice}</p>
                </div>
                {car.status && <span className="rounded-full bg-[#C8F542]/20 px-3 py-1 text-[11px] font-bold capitalize">{car.status}</span>}
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {[
                  { icon: Gauge, label: 'Mileage', value: formattedMileage },
                  { icon: Settings2, label: 'Gearbox', value: car.transmission || 'Automatic' },
                  { icon: Fuel, label: 'Fuel', value: car.fuel || 'Petrol' },
                ].map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div key={spec.label} className="rounded-2xl bg-[#F5F5F2] p-4 text-center">
                      <Icon className="w-5 h-5 mx-auto text-[#5E646C]" />
                      <div className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#5E646C]">{spec.label}</div>
                      <div className="mt-1 text-xs font-extrabold">{spec.value}</div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E646C]">About this vehicle</p>
                <p className="mt-3 text-sm leading-relaxed text-[#5E646C]">{car.description || 'No description has been added for this vehicle. Contact our team for more details.'}</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#C8F542] text-[#0B0D0F] px-6 py-3.5 text-sm font-bold hover:bg-[#d7fb6a] transition-colors"><MessageCircle className="w-4 h-4" /> Chat on WhatsApp</a>
                <Link to="/sell" className="inline-flex items-center gap-2 rounded-full border border-black/10 px-6 py-3.5 text-sm font-bold hover:bg-[#F5F5F2] transition-colors"><ArrowUpRight className="w-4 h-4" /> Sell yours</Link>
              </div>
            </div>

            <div className="rounded-[2rem] bg-[#0B0D0F] text-white p-7 md:p-8">
              <CalendarDays className="w-6 h-6 text-[#C8F542]" />
              <h3 className="mt-4 text-xl font-extrabold tracking-tight">Want to see it in person?</h3>
              <p className="mt-2 text-sm text-white/60 leading-relaxed">Ask our team about a viewing. We will confirm availability and explain the next steps.</p>
              <a href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white text-[#0B0D0F] px-6 py-3.5 text-sm font-bold hover:bg-[#F5F5F2] transition-colors">Book a viewing <ArrowUpRight className="w-4 h-4" /></a>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 md:px-8 py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-black/5 rounded-[2rem] p-7 md:p-8 space-y-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E646C]">Reviews</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Add a review</h2>
              <p className="mt-3 text-sm text-[#5E646C] leading-relaxed">Share your experience with this vehicle. Your review is published for other buyers.</p>
            </div>
            {reviewError && (
              <div className="flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{reviewError}</div>
            )}
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input className={inputClass} placeholder="Your name" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} required />
                <input type="email" className={inputClass} placeholder="Email (optional)" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <select className={inputClass} value={formData.rating} onChange={(e) => setFormData({ ...formData, rating: e.target.value })}>
                <option value="5">5 — Excellent</option><option value="4">4 — Good</option><option value="3">3 — Average</option><option value="2">2 — Poor</option><option value="1">1 — Terrible</option>
              </select>
              <textarea rows="4" className={`${inputClass} resize-none`} placeholder="Share your experience..." value={formData.comment} onChange={(e) => setFormData({ ...formData, comment: e.target.value })} required />
              <button type="submit" disabled={reviewSending} className="w-full rounded-2xl bg-[#0B0D0F] text-white px-6 py-4 text-sm font-bold hover:bg-[#1a1f24] transition-colors disabled:opacity-60">
                {reviewSending ? <span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Publishing…</span> : 'Publish review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-3xl font-extrabold tracking-tight">What buyers say</h2>
              {averageRating && <span className="inline-flex items-center gap-2 rounded-full bg-white border border-black/5 px-4 py-2 text-sm font-bold"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {averageRating} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>}
            </div>
            {reviewLoading ? (
              <div className="bg-white border border-black/5 rounded-[2rem] py-20 flex items-center justify-center gap-3 text-[#5E646C] text-sm font-semibold"><Loader2 className="w-4 h-4 animate-spin" /> Loading reviews...</div>
            ) : reviews.length === 0 ? (
              <div className="bg-white border border-dashed border-black/10 rounded-[2rem] py-20 text-center text-sm font-semibold text-[#5E646C]">No reviews yet. Be the first to share your experience.</div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-white border border-black/5 rounded-2xl p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-extrabold text-sm">{review.full_name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-amber-500 text-sm">{'★'.repeat(Number(review.rating))}{'☆'.repeat(5 - Number(review.rating))}</span>
                        <span className="text-[11px] font-semibold text-[#5E646C]">{review.created_at ? new Date(review.created_at).toLocaleDateString() : ''}</span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#5E646C]">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
