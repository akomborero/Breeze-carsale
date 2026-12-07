import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, AlertCircle } from 'lucide-react';
import { getCachedCars } from '../../utils/carsCache';
import { getPrerenderData } from '../../utils/prerenderData';
import { API_BASE_URL, normalizeImageUrl } from '../../utils/imageUrl';
import {
  vehicleTitle,
  vehicleDescription,
  vehicleSubject,
  vehicleImageAlt,
  primaryVehicleImage,
  vehicleSchema,
  breadcrumbSchema,
} from '../../utils/seoData';
import Seo from '../Seo';
import Breadcrumbs from '../Breadcrumbs';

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
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    rating: '5',
    comment: ''
  });

  useEffect(() => {
    let isActive = true;

    const fetchCarDetails = async (hasCached) => {
      try {
        setError(null);
        const response = await fetch(`https://breeze-carsale.onrender.com/api/cars/${id}`);

        if (!response.ok) {
          throw new Error('Vehicle details could not be loaded.');
        }

        const data = await response.json();
        if (isActive) setCar(data);

      } catch (err) {
        console.error('Error fetching car details:', err);
        // A cache hit or prerendered vehicle can safely keep rendering if the
        // live request fails; otherwise surface the error.
        if (isActive && !hasCached && !prerenderCar) {
          setError(err.message || 'Failed to load car details.');
        }
      } finally {
        if (isActive) setLoading(false);
      }
    };

    if (id) {
      // The shared cache stores a single normalized "image" per car and drops
      // car_images, so it can only be used as an instant placeholder. Always
      // fetch the live record as well, otherwise the gallery shows only one
      // photo even though the API returns all of them.
      // Deferred to a microtask so the placeholder render is not a synchronous
      // setState inside the effect body.
      Promise.resolve().then(() => {
        let hasCached = false;
        if (!prerenderCar) {
          try {
            const cached = getCachedCars();
            if (cached) {
              const found = cached.find((c) => String(c.id) === String(id));
              if (found) {
                hasCached = true;
                setCar(found);
                setLoading(false);
              }
            }
          } catch {
            // An unreadable cache is harmless; the live fetch below still runs.
          }
        }

        if (!hasCached && !prerenderCar) setLoading(true);
        return hasCached || !!prerenderCar;
      }).then((hasContent) => {
        if (isActive) fetchCarDetails(hasContent);
      });
    }

    return () => { isActive = false; };
  }, [id, prerenderCar]);

  useEffect(() => {
    if (!id) return undefined;
    let isActive = true;
    setReviewLoading(true);

    fetch(`${API_BASE_URL}/api/cars/${id}/reviews`)
      .then((res) => res.json())
      .then((data) => {
        if (isActive) setReviews(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error('Error loading reviews:', err);
        if (isActive) setReviewError('Reviews could not be loaded right now.');
      })
      .finally(() => {
        if (isActive) setReviewLoading(false);
      });

    return () => { isActive = false; };
  }, [id]);

  // Updated Helper: Safely parses car_images, handles Base64 formatting, and appends prefixes
  const extractImageUrls = (data) => {
    if (!data) return [];

    // Checked car_images first as returned by your database schema
    let rawList = data.car_images || data.images || data.image || data.gallery || [];

    if (typeof rawList === 'string') {
      try {
        rawList = JSON.parse(rawList);
      } catch {
        rawList = [rawList];
      }
    }

    if (!Array.isArray(rawList)) {
      rawList = [rawList];
    }

    return rawList
      .map((item) => {
        if (!item) return null;

        // Extracts string from objects like { image_url: '...' }, { url: '...' }, etc.
        let src = typeof item === 'object' 
          ? (item.image_url || item.url || item.path || item.secure_url || '') 
          : item;

        if (typeof src !== 'string' || !src.trim()) return null;

        src = src.trim();

        // Rewrite links to a previous backend host (or a relative path) before
        // any other handling, so older listings still show their photos.
        const normalizedSrc = normalizeImageUrl(src);
        if (normalizedSrc !== src) return normalizedSrc;

        // 1. Handle HTTP / HTTPS URLs directly
        if (src.startsWith('http://') || src.startsWith('https://')) {
          return src;
        }

        // 2. Handle Base64 strings with or without data: URI headers
        if (src.startsWith('data:image')) {
          return src;
        }

        // If it looks like raw Base64 (alphanumeric/padding), prefix it with base64 data URI
        if (/^[A-Za-z0-9+/=]+$/.test(src.substring(0, 100))) {
          return `data:image/png;base64,${src}`;
        }

        // 3. Handle relative server paths
        const cleanPath = src.startsWith('/') ? src : `/${src}`;
        return `https://breeze-carsale.onrender.com${cleanPath}`;
      })
      .filter(Boolean);
  };

  const galleryImages = extractImageUrls(car);
  // Ignore a selection left over from a previously viewed car.
  const activeImage = selectedImage && galleryImages.includes(selectedImage)
    ? selectedImage
    : galleryImages[0] || 'https://placehold.co/800x600/e2e8f0/1e293b?text=No+Image+Available';

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.comment) return;

    setReviewSending(true);
    setReviewError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/cars/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          rating: Number(formData.rating),
          comment: formData.comment,
        }),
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
      <div className="min-h-screen bg-white text-black flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 animate-spin text-neutral-400 mb-4" />
        <span className="text-xs font-black uppercase tracking-widest text-neutral-400">
          Loading Vehicle Details...
        </span>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="min-h-screen bg-white text-black flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-2xl font-black italic uppercase tracking-tight mb-2">VEHICLE NOT FOUND</h2>
        <p className="text-xs text-neutral-500 font-medium max-w-sm mb-6">
          {error || 'The requested car details could not be retrieved.'}
        </p>
      </div>
    );
  }

  const formattedPrice = typeof car.price === 'number' 
    ? `$${car.price.toLocaleString()}` 
    : car.price || 'Contact for Price';

  const formattedMileage = typeof car.mileage === 'number' 
    ? `${car.mileage.toLocaleString()} km` 
    : car.mileage || 'N/A';

  const whatsappNumber = car.whatsappNumber || '263771716547';
  const whatsappMessage = encodeURIComponent(
    `Hi, I am interested in the ${car.year || ''} ${car.make} ${car.model} listed for ${formattedPrice} on Breeze CarDealership.`
  );

  return (
    <div className="min-h-screen bg-white text-black py-10 px-6 md:px-12">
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
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-4/3 rounded-3xl overflow-hidden bg-neutral-100 border border-neutral-200">
              <img 
                src={activeImage}
                alt={vehicleImageAlt(car)}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://placehold.co/800x600/e2e8f0/1e293b?text=Image+Load+Failed';
                }}
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`aspect-square rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${
                      activeImage === imgUrl ? 'border-black scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={vehicleImageAlt(car, idx)} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <Breadcrumbs items={[
                { name: 'Home', url: '/' },
                { name: 'Cars for Sale', url: '/cars' },
                { name: vehicleSubject(car) || 'Vehicle Details', url: `/cars/${car.id || car._id}` },
              ]} />
              <span className="text-xs font-black uppercase tracking-widest text-neutral-400">
                {car.year || 'N/A'} MODEL
              </span>

              <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tight leading-none">
                {car.make} <span className="text-neutral-400">{car.model}</span>
              </h1>

              <div className="grid grid-cols-3 gap-3">
                <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-black uppercase text-neutral-400 block">MILEAGE</span>
                  <span className="text-xs font-black text-black">{formattedMileage}</span>
                </div>
                <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-black uppercase text-neutral-400 block">TRANSMISSION</span>
                  <span className="text-xs font-black text-black">{car.transmission || 'Automatic'}</span>
                </div>
                <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-black uppercase text-neutral-400 block">FUEL</span>
                  <span className="text-xs font-black text-black">{car.fuel || 'Petrol'}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-black">DESCRIPTION</h3>
                <p className="text-xs text-neutral-500 font-medium leading-relaxed">
                  {car.description || 'No description available for this vehicle.'}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">PRICE</span>
                <span className="text-3xl font-black italic tracking-tight">{formattedPrice}</span>
              </div>

              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                CHAT ON WHATSAPP
              </a>
            </div>
          </div>

        </div>

        {/* Reviews */}
        <div className="pt-12 border-t border-neutral-200 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 bg-neutral-50/80 rounded-3xl p-8 border border-neutral-100 space-y-6">
            <h2 className="text-2xl font-black italic uppercase tracking-tight">ADD A REVIEW</h2>
            <p className="text-[11px] leading-relaxed text-neutral-500 font-medium">
              Share your experience with this vehicle. Your review is published on this listing for other buyers.
            </p>
            {reviewError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-[11px] font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{reviewError}</span>
              </div>
            )}
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500">FULL NAME</label>
                <input
                  type="text"
                  placeholder="Your Name"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500">EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500">RATING</label>
                <select
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-extrabold focus:outline-none focus:border-black"
                >
                  <option value="5">5 — Excellent</option>
                  <option value="4">4 — Good</option>
                  <option value="3">3 — Average</option>
                  <option value="2">2 — Poor</option>
                  <option value="1">1 — Terrible</option>                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-wider text-neutral-500">COMMENT</label>
                <textarea
                  rows={4}
                  placeholder="Share your experience..."
                  value={formData.comment}
                  onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                  className="w-full bg-white border border-neutral-200 rounded-xl p-4 text-xs font-medium focus:outline-none focus:border-black resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={reviewSending}
                className="w-full py-4 bg-black text-white text-xs font-black uppercase tracking-wider rounded-2xl hover:bg-neutral-800 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {reviewSending ? (
                  <span className="inline-flex items-center justify-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> PUBLISHING…</span>
                ) : (
                  'PUBLISH REVIEW'
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-black italic uppercase tracking-tight">REVIEWS</h2>
              {averageRating && (
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700">
                  <span className="text-amber-500">★</span> {averageRating} · {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {reviewLoading ? (
              <div className="flex items-center justify-center gap-2 rounded-3xl border border-neutral-200 p-12 text-center text-xs font-semibold text-neutral-400">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading reviews...
              </div>
            ) : reviews.length === 0 ? (
              <div className="border border-dashed border-neutral-200 rounded-3xl p-12 text-center text-xs font-semibold text-neutral-400">
                No reviews yet. Be the first to share your experience.
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-white border border-neutral-100 rounded-2xl p-6 space-y-2 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-extrabold text-xs text-black">{review.full_name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-amber-500">{'★'.repeat(Number(review.rating))}{'☆'.repeat(5 - Number(review.rating))}</span>
                        <span className="text-[10px] font-semibold text-neutral-400">
                          {review.created_at ? new Date(review.created_at).toLocaleDateString() : ''}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-neutral-600 leading-relaxed font-medium">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}