import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, Plus, Trash2, Car, Database, Loader2, Upload, X,
  Menu, ChevronRight, LogOut, ArrowUpRight, Image as ImageIcon, ShieldCheck, Search, Pencil,
} from 'lucide-react';
import { clearCachedCars } from '../../utils/carsCache';
import { normalizeImageUrl } from '../../utils/imageUrl';
import ConfirmDialog from '../ConfirmDialog.jsx';
import EditCarModal from '../EditCarModal.jsx';
import { useToast } from '../../context/useToast.js';

const inputClass = 'w-full rounded-2xl border border-black/10 bg-[#FBFBFA] px-4 py-3 text-sm text-[#0B0D0F] placeholder-[#5E646C]/60 outline-none transition-all focus:border-[#0B0D0F] focus:bg-white focus:ring-4 focus:ring-[#C8F542]/15';

function Field({ label, htmlFor, required = false, hint, children }) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5E646C]">
        {label}{required && <span className="text-[#C8F542]"> *</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] leading-relaxed text-[#5E646C]">{hint}</p>}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, hint, accent = false }) {
  return (
    <div className={`relative overflow-hidden rounded-[1.75rem] border p-6 ${accent ? 'bg-[#0B0D0F] text-white border-[#0B0D0F]' : 'bg-white text-[#0B0D0F] border-black/5 shadow-[0_1px_2px_rgba(11,13,15,0.02)]'}`}>
      {accent && <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(200,245,66,0.22),transparent_55%)]" />}
      <div className="relative flex items-center justify-between">
        <p className={`text-[11px] font-bold uppercase tracking-[0.16em] ${accent ? 'text-white/55' : 'text-[#5E646C]'}`}>{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent ? 'bg-[#C8F542] text-[#0B0D0F]' : 'bg-[#F5F5F2] text-[#0B0D0F]'}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="relative mt-6 text-4xl font-extrabold leading-none tracking-tight tabular-nums">{value}</p>
      <p className={`relative mt-2 text-sm ${accent ? 'text-white/55' : 'text-[#5E646C]'}`}>{hint}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    available: 'bg-[#C8F542]/20 text-[#0B0D0F]',
    reserved: 'bg-amber-50 text-amber-700',
    sold: 'bg-black/5 text-[#5E646C]',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold capitalize ${styles[status] || styles.available}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'sold' ? 'bg-[#5E646C]/40' : status === 'reserved' ? 'bg-amber-500' : 'bg-[#7FAF00]'}`} />
      {status}
    </span>
  );
}

export default function ManageInventory({ onLogout }) {
  const [fleet, setFleet] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [editingCar, setEditingCar] = useState(null);
  const [query, setQuery] = useState('');
  const { showToast } = useToast();

  const [form, setForm] = useState({
    make: '', model: '', year: '', price: '', mileage: '', description: '', status: 'available',
  });

  useEffect(() => { fetchCars(); }, []);

  const fetchCars = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('https://breeze-carsale.onrender.com/api/cars');
      if (response.ok) {
        const data = await response.json();
        setFleet(data);
      }
    } catch (error) {
      console.error('Error fetching cars:', error);
      showToast('Could not load your inventory. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    const newImagePreviews = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      previewUrl: URL.createObjectURL(file)
    }));
    setSelectedImages((prev) => [...prev, ...newImagePreviews]);
  };

  const handleRemoveImage = (idToRemove) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== idToRemove));
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    if (!form.make || !form.model || !form.price) {
      showToast('Please provide a make, model and price before publishing.', 'error');
      return;
    }

    setIsSubmitting(true);
    const token = localStorage.getItem('adminToken');

    try {
      const base64Images = await Promise.all(selectedImages.map((imgObj) => fileToBase64(imgObj.file)));
      const payload = {
        make: form.make, model: form.model,
        year: Number(form.year) || 2023, price: Number(form.price) || 0,
        mileage: Number(form.mileage) || 0, description: form.description,
        status: form.status, images: base64Images
      };

      const response = await fetch('https://breeze-carsale.onrender.com/api/cars', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to create car');
      }

      const result = await response.json();
      const createdCar = result.car || result;
      setFleet([createdCar, ...fleet]);
      try { clearCachedCars(); } catch(e){}

      if (result.imageError) {
        showToast(`Vehicle created, but some photos failed to save: ${result.imageError}`, 'error');
      } else {
        showToast(`${createdCar.make || 'Vehicle'} ${createdCar.model || ''} published successfully.`, 'success');
      }

      setForm({ make: '', model: '', year: '', price: '', mileage: '', description: '', status: 'available' });
      setSelectedImages([]);
    } catch (error) {
      showToast(error.message || 'Failed to publish vehicle.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCar = (id) => setPendingDeleteId(id);

  const handleCarSaved = (updatedCar, message, imageError) => {
    setFleet((prev) => prev.map((car) => (
      (car.id || car._id) === (updatedCar.id || updatedCar._id) ? updatedCar : car
    )));
    setEditingCar(null);
    try { clearCachedCars(); } catch (e) { /* cache unavailable */ }
    if (imageError) showToast(imageError, 'error');
    else showToast(message || 'Vehicle updated successfully.', 'success');
  };

  const confirmDeleteCar = async () => {
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    const token = localStorage.getItem('adminToken');
    try {
      const response = await fetch(`https://breeze-carsale.onrender.com/api/cars/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setFleet(fleet.filter((car) => (car.id || car._id) !== id));
        try { clearCachedCars(); } catch(e){}
        showToast('Vehicle deleted successfully.', 'success');
      } else {
        const err = await response.json();
        showToast(err.message || 'Failed to delete vehicle.', 'error');
      }
    } catch (error) {
      showToast('Error deleting vehicle: ' + error.message, 'error');
    }
  };

  const adminEmail = localStorage.getItem('adminEmail') || 'Administrator';
  const availableCount = fleet.filter((car) => (car.status || 'available') === 'available').length;
  const reservedCount = fleet.filter((car) => car.status === 'reserved').length;
  const initial = adminEmail.charAt(0).toUpperCase();
  const filteredFleet = fleet.filter((car) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return `${car.make} ${car.model} ${car.year} ${car.status}`.toLowerCase().includes(q);
  });

  return (
    <div id="admin-top" className="admin-shell min-h-screen bg-[#F5F5F2] text-[#0B0D0F]">
      <div className="flex items-center justify-between border-b border-black/5 bg-white/80 backdrop-blur-xl px-5 py-4 lg:hidden sticky top-0 z-30">
        <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight text-[#0B0D0F]">
          <span className="w-8 h-8 rounded-lg bg-[#0B0D0F] text-[#C8F542] flex items-center justify-center text-sm font-black">B</span>
          Breeze CarDealership Admin
        </Link>
        <button type="button" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle admin navigation" aria-expanded={sidebarOpen} className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 bg-white text-[#0B0D0F]">
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      <div className="flex w-full">
        <aside className={`${sidebarOpen ? 'block' : 'hidden'} w-full shrink-0 bg-[#0B0D0F] text-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-[280px]`}>
          <div className="flex h-full flex-col p-6">
            <Link to="/" className="flex items-center gap-3 group">
              <span className="w-11 h-11 rounded-2xl bg-[#C8F542] text-[#0B0D0F] flex items-center justify-center font-black text-lg group-hover:scale-105 transition-transform">B</span>
              <div>
                <div className="text-lg font-extrabold tracking-tight">Breeze <span className="text-white/45">CarDealership</span></div>
                <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#C8F542]">Admin Console</div>
              </div>
            </Link>

            <div className="mt-10 space-y-2">
              <p className="px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/35">Workspace</p>
              <a href="#admin-top" onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold text-white border border-white/5">
                <LayoutDashboard className="h-4 w-4 text-[#C8F542]" /> Inventory
              </a>
              <a href="#create-listing" onClick={() => setSidebarOpen(false)} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-white/65 hover:bg-white/5 hover:text-white transition-colors">
                <Plus className="h-4 w-4" /> Add vehicle
              </a>
              <Link to="/" onClick={() => setSidebarOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-white/65 hover:bg-white/5 hover:text-white transition-colors">
                <span className="flex items-center gap-3"><ArrowUpRight className="h-4 w-4" /> View website</span>
              </Link>
            </div>

            <div className="mt-auto rounded-[1.5rem] bg-white/5 border border-white/8 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C8F542] text-sm font-black text-[#0B0D0F]">{initial}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{adminEmail}</p>
                  <p className="text-xs text-white/45">Administrator</p>
                </div>
              </div>
              {onLogout && (
                <button type="button" onClick={onLogout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-bold text-white/80 transition-colors hover:bg-white hover:text-[#0B0D0F]">
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              )}
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="border-b border-black/5 bg-white/70 backdrop-blur-xl sticky top-0 z-20 hidden lg:block">
            <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-8 py-4">
              <div className="flex items-center gap-2 text-sm text-[#5E646C]">
                <span>Admin</span><ChevronRight className="h-4 w-4 text-black/20" /><span className="font-semibold text-[#0B0D0F]">Inventory</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B0D0F] text-xs font-bold text-[#C8F542]">{initial}</span>
                  <div>
                    <p className="max-w-[180px] truncate text-xs font-bold text-[#0B0D0F]">{adminEmail}</p>
                    <p className="text-[11px] text-[#5E646C]">Administrator</p>
                  </div>
                </div>
                {onLogout && (
                  <button type="button" onClick={onLogout} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#5E646C] transition-colors hover:bg-black/5 hover:text-[#0B0D0F]">
                    <LogOut className="h-3.5 w-3.5" /> Sign out
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-[1400px] space-y-8 px-5 py-8 md:px-8 md:py-10">
            <div className="admin-enter flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-3">Fleet management</p>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#0B0D0F] leading-[0.95]">Inventory <span className="text-[#5E646C]">control.</span></h1>
                <p className="mt-3 text-sm md:text-base text-[#5E646C] max-w-2xl">Add, manage, and publish the vehicles that appear on Breeze CarDealership.</p>
              </div>
              <a href="#create-listing" className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-[#0B0D0F] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#1a1f24] shadow-[0_12px_30px_rgba(11,13,15,0.18)]">
                <Plus className="h-4 w-4" /> Add vehicle
              </a>
            </div>

            <div className="admin-enter grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard icon={Car} label="Total vehicles" value={fleet.length} hint="In your inventory" accent />
              <StatCard icon={Database} label="Available" value={availableCount} hint="Ready for buyers" />
              <StatCard icon={LayoutDashboard} label="Reserved" value={reservedCount} hint="Currently held" />
              <div className="rounded-[1.75rem] border border-black/5 bg-white p-6 shadow-[0_1px_2px_rgba(11,13,15,0.02)]">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5E646C]">Account</p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F5F2] text-[#0B0D0F]"><ShieldCheck className="h-4 w-4" /></span>
                </div>
                <p className="mt-6 truncate text-lg font-bold tracking-tight text-[#0B0D0F]">{adminEmail}</p>
                <p className="mt-2 text-sm text-[#5E646C]">Administrator access</p>
              </div>
            </div>

            <section id="create-listing" className="admin-enter scroll-mt-24 overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-[0_1px_2px_rgba(11,13,15,0.02)]">
              <div className="flex flex-col gap-4 border-b border-black/5 px-6 py-6 md:px-8 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8F542] bg-[#0B0D0F] inline-flex px-3 py-1 rounded-full mb-3">New listing</p>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#0B0D0F]">Add a vehicle</h2>
                  <p className="mt-1 text-sm text-[#5E646C]">Enter details, upload photos, and publish to the live site.</p>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#F5F5F2] px-4 py-2 text-xs font-semibold text-[#5E646C]">
                  <ImageIcon className="h-3.5 w-3.5" /> Photos optional
                </span>
              </div>

              <form onSubmit={handleCreateListing} className="space-y-8 p-6 md:p-8">
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  <Field label="Make" htmlFor="make" required><input id="make" type="text" placeholder="e.g. Toyota" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className={inputClass} required /></Field>
                  <Field label="Model" htmlFor="model" required><input id="model" type="text" placeholder="e.g. RAV4" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className={inputClass} required /></Field>
                  <Field label="Price (USD)" htmlFor="price" required><input id="price" type="number" placeholder="0.00" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputClass} required /></Field>
                  <Field label="Year" htmlFor="year"><input id="year" type="number" placeholder="e.g. 2023" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className={inputClass} /></Field>
                  <Field label="Mileage (km)" htmlFor="mileage"><input id="mileage" type="number" placeholder="e.g. 15000" value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} className={inputClass} /></Field>
                  <Field label="Status" htmlFor="status">
                    <select id="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                    </select>
                  </Field>
                </div>

                <Field label="Description" htmlFor="description" hint="Optional details about condition, features, or history.">
                  <textarea id="description" rows="4" placeholder="Describe the vehicle, its condition and key features..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputClass} resize-none`} />
                </Field>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E646C]">Photos</p>
                    <p className="mt-1 text-[11px] text-[#5E646C]">Select one or more images. PNG, JPG or WEBP.</p>
                  </div>
                  <label className="group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.5rem] border-2 border-dashed border-black/10 bg-[#FBFBFA] px-6 py-12 text-center transition-all hover:border-[#C8F542] hover:bg-[#C8F542]/5">
                    <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" />
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B0D0F] text-[#C8F542] group-hover:scale-105 transition-transform"><Upload className="h-5 w-5" /></span>
                    <span className="text-sm font-bold text-[#0B0D0F]">Drop photos here or click to upload</span>
                    <span className="text-xs text-[#5E646C]">Multiple images supported</span>
                  </label>

                  {selectedImages.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                      {selectedImages.map((img) => (
                        <div key={img.id} className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-black/5 bg-[#F5F5F2]">
                          <img src={img.previewUrl} alt="Upload preview" className="h-full w-full object-cover" />
                          <button type="button" onClick={() => handleRemoveImage(img.id)} aria-label="Remove image" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 text-[#0B0D0F] shadow-sm transition-colors hover:bg-red-500 hover:text-white">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 border-t border-black/5 pt-6">
                  <p className="text-xs text-[#5E646C] mr-auto">Changes publish live to the website.</p>
                  <button type="submit" disabled={isSubmitting} className="inline-flex w-full sm:w-auto min-w-[180px] items-center justify-center gap-2 rounded-2xl bg-[#C8F542] px-6 py-3.5 text-sm font-bold text-[#0B0D0F] transition-colors hover:bg-[#d7fb6a] disabled:cursor-not-allowed disabled:opacity-60">
                    {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Publishing…</> : 'Publish vehicle'}
                  </button>
                </div>
              </form>
            </section>

            <section className="admin-enter overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-[0_1px_2px_rgba(11,13,15,0.02)]">
              <div className="flex flex-col gap-4 border-b border-black/5 px-6 py-6 md:px-8 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#0B0D0F]">Live inventory</h2>
                  <p className="mt-1 text-sm text-[#5E646C]">{fleet.length} vehicle{fleet.length !== 1 ? 's' : ''} from the connected backend.</p>
                </div>
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5E646C]" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search vehicles..." className="w-full rounded-2xl border border-black/10 bg-[#FBFBFA] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#0B0D0F] focus:ring-4 focus:ring-[#C8F542]/15" />
                </div>
              </div>

              {isLoading ? (
                <div className="p-6 md:p-8 space-y-4">
                  {[0, 1, 2, 3].map((row) => (
                    <div key={row} className="flex items-center gap-4 animate-pulse">
                      <div className="h-14 w-20 rounded-xl bg-black/5" />
                      <div className="flex-1 space-y-2"><div className="h-3 w-1/3 rounded bg-black/5" /><div className="h-3 w-1/5 rounded bg-black/5" /></div>
                    </div>
                  ))}
                </div>
              ) : filteredFleet.length === 0 ? (
                <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F5F2] text-[#5E646C]"><Car className="h-7 w-7" /></span>
                  <div>
                    <p className="text-lg font-bold text-[#0B0D0F]">{fleet.length === 0 ? 'No vehicles yet' : 'No matches found'}</p>
                    <p className="mt-1 text-sm text-[#5E646C] max-w-sm">{fleet.length === 0 ? 'Add your first vehicle to start building your showroom.' : 'Try a different search term.'}</p>
                  </div>
                  {fleet.length === 0 && <a href="#create-listing" className="inline-flex items-center gap-2 rounded-2xl bg-[#0B0D0F] px-5 py-3 text-sm font-bold text-white hover:bg-[#1a1f24]"><Plus className="h-4 w-4" /> Add vehicle</a>}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-black/5 bg-[#FBFBFA] text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E646C]">
                        <th className="px-6 md:px-8 py-4 font-bold">Vehicle</th>
                        <th className="px-6 py-4 font-bold">Year</th>
                        <th className="px-6 py-4 font-bold">Price</th>
                        <th className="px-6 py-4 font-bold">Status</th>
                        <th className="px-6 md:px-8 py-4 text-right font-bold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {filteredFleet.map((car, index) => {
                        const carId = car.id || car._id || index;
                        return (
                          <tr key={carId} className="group transition-colors hover:bg-[#FBFBFA]">
                            <td className="px-6 md:px-8 py-4">
                              <div className="flex items-center gap-4">
                                {normalizeImageUrl(car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || car.images?.[0] || '') ? (
                                  <img src={normalizeImageUrl(car.car_images?.find((img) => img.is_primary)?.image_url || car.car_images?.[0]?.image_url || car.images?.[0] || '')} alt={car.model} className="h-14 w-20 rounded-xl border border-black/5 object-cover bg-[#F5F5F2]" />
                                ) : (
                                  <span className="flex h-14 w-20 items-center justify-center rounded-xl border border-black/5 bg-[#F5F5F2] text-[#5E646C]"><Car className="h-5 w-5" /></span>
                                )}
                                <div>
                                  <p className="text-sm font-bold text-[#0B0D0F]">{car.make} {car.model}</p>
                                  <p className="text-xs text-[#5E646C] mt-0.5">{car.mileage ? `${Number(car.mileage).toLocaleString()} km` : 'Mileage N/A'}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm font-medium tabular-nums text-[#5E646C]">{car.year}</td>
                            <td className="px-6 py-4 text-sm font-extrabold tabular-nums text-[#0B0D0F]">${car.price?.toLocaleString()}</td>
                            <td className="px-6 py-4"><StatusBadge status={car.status || 'available'} /></td>
                            <td className="px-6 md:px-8 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button type="button" onClick={() => setEditingCar(car)} aria-label={`Edit ${car.make} ${car.model}`} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 text-[#5E646C] transition-all hover:border-[#C8F542] hover:bg-[#C8F542]/20 hover:text-[#0B0D0F]">
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button type="button" onClick={() => handleDeleteCar(carId)} aria-label={`Delete ${car.make} ${car.model}`} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 text-[#5E646C] transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      {editingCar && (
        <EditCarModal
          car={editingCar}
          onClose={() => setEditingCar(null)}
          onSaved={handleCarSaved}
        />
      )}

      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        title="Delete this vehicle?"
        message="This permanently removes the vehicle and its stored photos. This action cannot be undone."
        confirmLabel="Delete vehicle"
        cancelLabel="Keep vehicle"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={confirmDeleteCar}
      />
    </div>
  );
}
