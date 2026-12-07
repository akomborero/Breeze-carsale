import { useState } from 'react';
import { DollarSign, ShieldCheck, Zap, CheckCircle2, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../../utils/imageUrl';
import Seo from '../Seo';
import { breadcrumbSchema } from '../../utils/seoData';
import Breadcrumbs from '../Breadcrumbs';

export default function SellYourCar() {
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: '',
    mileage: '',
    condition: 'Excellent',
    askingPrice: '',
    fullName: '',
    phone: '',
    notes: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setSubmitError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not send your enquiry. Please try again.');
      setIsSubmitted(true);
    } catch (error) {
      setSubmitError(error.message || 'Could not send your enquiry. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  // Construct direct WhatsApp message with form details
  const whatsappMessage = encodeURIComponent(
    `*NEW VEHICLE SELL/TRADE INQUIRY*\n\n` +
    `*Vehicle:* ${formData.year} ${formData.make} ${formData.model}\n` +
    `*Mileage:* ${formData.mileage} km\n` +
    `*Condition:* ${formData.condition}\n` +
    `*Asking Price:* $${formData.askingPrice}\n\n` +
    `*Seller Name:* ${formData.fullName}\n` +
    `*Contact:* ${formData.phone}\n` +
    `*Notes:* ${formData.notes || 'N/A'}`
  );

  return (
    <div className="min-h-screen bg-white text-black py-12 px-6 md:px-12 font-sans">
      <Seo
        title="Sell Your Car"
        description="Enquire about selling or consigning your vehicle with Breeze CarDealership in Gweru."
        url="/sell"
        schema={breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Sell Your Car', url: '/sell' }])}
      />
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Header Banner */}
        <div className="space-y-4 border-b border-neutral-100 pb-8 text-center max-w-3xl mx-auto">
          <div className="flex justify-center">
            <Breadcrumbs items={[{ name: 'Home', url: '/' }, { name: 'Sell Your Car', url: '/sell' }]} />
          </div>
          <span className="text-xs font-black uppercase tracking-widest text-neutral-400">
            BREEZE CARDEALERSHIP VALUATION & CONSIGNMENT
          </span>
          <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tight">
            SELL OR TRADE <span className="text-neutral-400">YOUR CAR</span>
          </h1>
          <p className="text-sm text-neutral-500 font-medium">
            Tell us about your vehicle and our team will get back to you about a valuation or consignment.
          </p>
        </div>

        {/* Value Proposition Ribbon */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-6 space-y-2 flex items-start gap-4">
            <div className="p-3 bg-black text-white rounded-2xl shrink-0">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black italic uppercase">Clear Offer Discussion</h3>
              <p className="text-xs text-neutral-500 font-medium">We will discuss a price with you based on the details you provide.</p>
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-6 space-y-2 flex items-start gap-4">
            <div className="p-3 bg-black text-white rounded-2xl shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black italic uppercase">Direct Process</h3>
              <p className="text-xs text-neutral-500 font-medium">You speak to our team directly about your vehicle.</p>
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-6 space-y-2 flex items-start gap-4">
            <div className="p-3 bg-black text-white rounded-2xl shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black italic uppercase">Simple Enquiry</h3>
              <p className="text-xs text-neutral-500 font-medium">Send your details and we will explain the next steps.</p>
            </div>
          </div>
        </div>

        {/* Main Form Section */}
        <div className="max-w-4xl mx-auto bg-neutral-50 border border-neutral-100 rounded-3xl p-8 md:p-12 shadow-sm">
          {isSubmitted ? (
            <div className="text-center py-12 space-y-6">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black italic uppercase">Enquiry Received</h2>
                <p className="text-xs text-neutral-500 max-w-md mx-auto">
                  Thank you. We have saved your vehicle details and our team will be in touch. You can also send the same details straight to WhatsApp.
                </p>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href={`https://wa.me/263771716547?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-wider px-8 py-4 rounded-full transition-colors flex items-center justify-center gap-2"
                >
                  <span>SEND VIA WHATSAPP</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  onClick={() => setIsSubmitted(false)}
                  className="bg-white border border-neutral-200 text-black font-black text-xs uppercase tracking-wider px-8 py-4 rounded-full hover:bg-neutral-100 transition-colors"
                >
                  SUBMIT ANOTHER
                </button>
              </div>
            </div>
          ) : (
            <>
              {submitError && (
                <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-8">
              <div className="border-b border-neutral-200 pb-4">
                <h2 className="text-lg font-black italic uppercase tracking-tight">1. VEHICLE DETAILS</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">MAKE</label>
                  <input
                    type="text"
                    name="make"
                    required
                    placeholder="e.g. Toyota, Mazda, BMW"
                    value={formData.make}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">MODEL</label>
                  <input
                    type="text"
                    name="model"
                    required
                    placeholder="e.g. Fortuner, CX-5, 320i"
                    value={formData.model}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">YEAR</label>
                  <input
                    type="number"
                    name="year"
                    required
                    placeholder="e.g. 2018"
                    value={formData.year}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">MILEAGE (KM)</label>
                  <input
                    type="text"
                    name="mileage"
                    required
                    placeholder="e.g. 75,000"
                    value={formData.mileage}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">CONDITION</label>
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-extrabold focus:outline-none focus:border-black"
                  >
                    <option value="Excellent">Excellent (Like New)</option>
                    <option value="Good">Good (Normal wear & tear)</option>
                    <option value="Fair">Fair (Needs minor repairs)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">DESIRED PRICE ($ USD)</label>
                  <input
                    type="number"
                    name="askingPrice"
                    required
                    placeholder="e.g. 15000"
                    value={formData.askingPrice}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div className="border-b border-neutral-200 pb-4 pt-4">
                <h2 className="text-lg font-black italic uppercase tracking-tight">2. SELLER INFORMATION</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">FULL NAME</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="John Doe"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-400">PHONE / WHATSAPP NUMBER</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="+263 77 000 0000"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-black"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-neutral-400">ADDITIONAL NOTES / SPECIFICATIONS</label>
                <textarea
                  name="notes"
                  rows="3"
                  placeholder="Mention added features, service history, or current location..."
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full bg-white border border-neutral-200 rounded-xl p-4 text-xs font-semibold focus:outline-none focus:border-black"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full bg-black text-white font-black text-xs uppercase tracking-widest py-4 rounded-full hover:bg-neutral-800 transition-all cursor-pointer shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSending ? (
                  <span className="inline-flex items-center justify-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> SENDING ENQUIRY…</span>
                ) : (
                  <>SEND ENQUIRY &rarr;</>
                )}
              </button>
              </form>
            </>
          )}
        </div>

      </div>
    </div>
  );
}