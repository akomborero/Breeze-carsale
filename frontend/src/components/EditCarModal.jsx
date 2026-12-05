import { useEffect, useState } from 'react';
import { X, Save, Upload, Image as ImageIcon, Star, Loader2, AlertCircle, Check } from 'lucide-react';
import { API_BASE_URL, normalizeImageUrl } from '../utils/imageUrl';

const inputClass = 'w-full rounded-2xl border border-black/10 bg-[#FBFBFA] px-4 py-3 text-sm text-[#0B0D0F] placeholder-[#5E646C]/60 outline-none transition-all focus:border-[#0B0D0F] focus:bg-white focus:ring-4 focus:ring-[#C8F542]/15';

function Field({ label, children, required = false, hint }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5E646C]">
        {label}{required && <span className="text-[#C8F542]"> *</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] text-[#5E646C]">{hint}</p>}
    </div>
  );
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
}

export default function EditCarModal({ car, onClose, onSaved }) {
  const [form, setForm] = useState({
    make: car.make || '',
    model: car.model || '',
    year: car.year && car.year !== 'N/A' ? car.year : '',
    price: car.price || '',
    mileage: car.mileage && car.mileage !== 'N/A' ? car.mileage : '',
    description: car.description || '',
    status: car.status || 'available',
  });
  const [existingImages, setExistingImages] = useState(car.car_images || car.images || []);
  const [removedIds, setRemovedIds] = useState([]);
  const [primaryId, setPrimaryId] = useState(() => {
    const imgs = car.car_images || car.images || [];
    return (imgs.find((img) => img.is_primary) || imgs[0])?.id ?? '';
  });
  const [newImages, setNewImages] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === 'Escape' && !isSaving) onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSaving, onClose]);

  const visibleImages = existingImages.filter((img) => !removedIds.includes(img.id));

  const handleAddImages = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    const additions = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setNewImages((prev) => [...prev, ...additions]);
    event.target.value = '';
  };

  const toggleRemove = (id) => {
    const willRemove = !removedIds.includes(id);
    setRemovedIds((prev) => (willRemove ? [...prev, id] : prev.filter((item) => item !== id)));
    if (willRemove && Number(primaryId) === Number(id)) {
      setPrimaryId(visibleImages.find((img) => img.id !== id)?.id ?? '');
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!form.make || !form.model || !form.price) {
      setMessage({ type: 'error', text: 'Make, model and price are required.' });
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const base64Images = await Promise.all(newImages.map((img) => fileToBase64(img.file)));
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_BASE_URL}/api/cars/${car.id || car._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...form,
          year: Number(form.year) || 0,
          price: Number(form.price) || 0,
          mileage: Number(form.mileage) || 0,
          removeImageIds: removedIds,
          primaryImageId: primaryId,
          images: base64Images,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update vehicle.');

      onSaved(data.car, data.message, data.imageError);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to update vehicle.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-[#0B0D0F]/55 p-4 backdrop-blur-md" onClick={() => { if (!isSaving) onClose(); }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-car-title"
        className="admin-modal-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] bg-white shadow-[0_40px_120px_-20px_rgba(11,13,15,0.55)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-black/5 bg-white/95 px-6 py-5 backdrop-blur-xl md:px-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#5E646C]">Edit listing</p>
            <h2 id="edit-car-title" className="mt-1 text-2xl font-extrabold tracking-tight text-[#0B0D0F]">
              {car.make} {car.model}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close editor" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F2] text-[#5E646C] transition-colors hover:bg-[#0B0D0F] hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-8 px-6 py-7 md:px-8">
          {message && (
            <div className={`flex items-start gap-3 rounded-2xl p-4 text-sm ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-[#C8F542]/15 text-[#0B0D0F]'}`}>
              {message.type === 'error' ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <Check className="mt-0.5 h-4 w-4 shrink-0" />}
              <span>{message.text}</span>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <Field label="Make" required>
              <input className={inputClass} value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} placeholder="e.g. Toyota" />
            </Field>
            <Field label="Model" required>
              <input className={inputClass} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="e.g. RAV4" />
            </Field>
            <Field label="Price (USD)" required>
              <input type="number" className={inputClass} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
            </Field>
            <Field label="Year">
              <input type="number" className={inputClass} value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="e.g. 2023" />
            </Field>
            <Field label="Mileage (km)">
              <input type="number" className={inputClass} value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} placeholder="e.g. 15000" />
            </Field>
            <Field label="Status">
              <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </Field>
          </div>

          <Field label="Description" hint="Condition, features, service history — anything a buyer should know.">
            <textarea rows="4" className={`${inputClass} resize-none`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the vehicle..." />
          </Field>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E646C]">Current photos</p>
              <p className="mt-1 text-[11px] text-[#5E646C]">Choose a cover photo with the star, or remove photos with the X.</p>
            </div>

            {visibleImages.length === 0 && newImages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-black/10 bg-[#FBFBFA] px-6 py-10 text-center">
                <ImageIcon className="mx-auto h-6 w-6 text-[#5E646C]" />
                <p className="mt-3 text-sm font-semibold text-[#0B0D0F]">No photos on this vehicle yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {visibleImages.map((img) => {
                  const src = normalizeImageUrl(img.image_url);
                  const isPrimary = Number(primaryId) === Number(img.id);
                  return (
                    <div key={img.id} className={`relative aspect-[4/3] overflow-hidden rounded-2xl border-2 ${isPrimary ? 'border-[#C8F542]' : 'border-transparent'} bg-[#F5F5F2]`}>
                      <img src={src} alt="Vehicle photo" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPrimaryId(img.id)}
                        aria-label="Set as cover photo"
                        className={`absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl shadow-sm transition-colors ${isPrimary ? 'bg-[#C8F542] text-[#0B0D0F]' : 'bg-white/95 text-[#5E646C] hover:text-[#0B0D0F]'}`}
                      >
                        <Star className={`h-4 w-4 ${isPrimary ? 'fill-current' : ''}`} />
                      </button>
                      <button type="button" onClick={() => toggleRemove(img.id)} aria-label="Remove photo" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 text-[#5E646C] hover:bg-red-500 hover:text-white transition-colors">
                        <X className="h-4 w-4" />
                      </button>
                      {isPrimary && <span className="absolute bottom-2 left-2 rounded-full bg-[#0B0D0F] px-2.5 py-1 text-[10px] font-bold text-white">Cover</span>}
                    </div>
                  );
                })}

                {newImages.map((img) => (
                  <div key={img.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-dashed border-[#C8F542] bg-[#F5F5F2]">
                    <img src={img.previewUrl} alt="New photo preview" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => setNewImages((prev) => prev.filter((item) => item.id !== img.id))} aria-label="Remove new photo" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 text-[#5E646C] hover:bg-red-500 hover:text-white transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#C8F542] px-2.5 py-1 text-[10px] font-bold text-[#0B0D0F]">New</span>
                  </div>
                ))}
              </div>
            )}

            <label className="group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 border-dashed border-black/10 bg-[#FBFBFA] px-6 py-10 text-center transition-all hover:border-[#C8F542] hover:bg-[#C8F542]/5">
              <input type="file" accept="image/*" multiple onChange={handleAddImages} className="hidden" />
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B0D0F] text-[#C8F542] group-hover:scale-105 transition-transform"><Upload className="h-5 w-5" /></span>
              <span className="text-sm font-bold text-[#0B0D0F]">Add more photos</span>
              <span className="text-xs text-[#5E646C]">JPEG, PNG, WEBP or GIF</span>
            </label>
          </div>

          <div className="flex flex-col-reverse items-center justify-end gap-3 border-t border-black/5 pt-6 sm:flex-row">
            <button type="button" onClick={onClose} disabled={isSaving} className="w-full sm:w-auto rounded-2xl border border-black/10 px-6 py-3.5 text-sm font-bold text-[#0B0D0F] hover:bg-[#F5F5F2] disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className="inline-flex w-full sm:w-auto min-w-[190px] items-center justify-center gap-2 rounded-2xl bg-[#C8F542] px-6 py-3.5 text-sm font-bold text-[#0B0D0F] hover:bg-[#d7fb6a] disabled:cursor-not-allowed disabled:opacity-60">
              {isSaving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</> : <><Save className="h-4 w-4" /> Save changes</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
