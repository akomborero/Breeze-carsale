import { useState } from 'react';
import { DollarSign, ShieldCheck, Zap, CheckCircle2, ArrowRight, Loader2, AlertCircle, MessageCircle, Clock } from 'lucide-react';
import { API_BASE_URL } from '../../utils/imageUrl';
import Seo from '../Seo';
import PageHero from '../PageHero';
import { breadcrumbSchema } from '../../utils/seoData';

const inputClass = 'w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-[#0B0D0F] placeholder-[#5E646C]/60 outline-none transition-all focus:border-[#0B0D0F] focus:ring-4 focus:ring-[#C8F542]/15';

const benefits = [
  { icon: DollarSign, title: 'Clear offer discussion', desc: 'We discuss a price based on the details you give us — no guesswork.' },
  { icon: Zap, title: 'Direct process', desc: 'You speak with our team directly about your vehicle.' },
  { icon: ShieldCheck, title: 'Simple enquiry', desc: 'Send your details and we will explain the next steps.' },
];

export default function SellYourCar() {
  const [formData, setFormData] = useState({
    make: '', model: '', year: '', mileage: '', condition: 'Excellent',
    askingPrice: '', fullName: '', phone: '', notes: '',
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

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

  const whatsappMessage = encodeURIComponent(
    `*NEW VEHICLE SELL/TRADE ENQUIRY*\n\n` +
    `*Vehicle:* ${formData.year} ${formData.make} ${formData.model}\n` +
    `*Mileage:* ${formData.mileage} km\n` +
    `*Condition:* ${formData.condition}\n` +
    `*Asking Price:* $${formData.askingPrice}\n\n` +
    `*Seller:* ${formData.fullName}\n*Contact:* ${formData.phone}\n` +
    `*Notes:* ${formData.notes || 'N/A'}`
  );

  return (
    <div className="bg-[#F5F5F2] text-[#0B0D0F]">
      <Seo
        title="Sell Your Car — Breeze CarDealership"
        description="Enquire about selling or consigning your vehicle with Breeze CarDealership in Gweru, Zimbabwe."
        url="/sell"
        schema={breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Sell Your Car', url: '/sell' }])}
      />

      <PageHero
        eyebrow="Sell with us"
        title={<>Sell or trade <span className="text-[#5E646C]">your car.</span></>}
        description="Tell us about your vehicle and our team will get back to you about a valuation or consignment."
        items={[{ name: 'Home', url: '/' }, { name: 'Sell Your Car', url: '/sell' }]}
      />

      <section className="px-5 md:px-8 pb-8">
        <div className="max-w-[1400px] mx-auto grid md:grid-cols-3 gap-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div key={benefit.title} className="bg-white border border-black/5 rounded-[1.75rem] p-6 flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#0B0D0F] text-[#C8F542] flex items-center justify-center shrink-0"><Icon className="w-5 h-5" /></div>
                <div>
                  <div className="text-[10px] font-bold text-[#5E646C]">0{index + 1}</div>
                  <h3 className="mt-1 text-base font-extrabold tracking-tight capitalize">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5E646C]">{benefit.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-5 md:px-8 pb-20 md:pb-28">
        <div className="max-w-[1400px] mx-auto grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-black/5 rounded-[2rem] p-7 md:p-10">
            {isSubmitted ? (
              <div className="py-16 text-center">
                <div className="w-16 h-16 rounded-full bg-[#C8F542] text-[#0B0D0F] flex items-center justify-center mx-auto"><CheckCircle2 className="w-8 h-8" /></div>
                <h2 className="mt-6 text-3xl font-extrabold tracking-tight">Enquiry received</h2>
                <p className="mt-3 text-sm text-[#5E646C] max-w-lg mx-auto leading-relaxed">Thank you. We have saved your vehicle details and our team will be in touch. You can also send the same details straight to WhatsApp.</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <a href={`https://wa.me/263771716547?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-6 py-3.5 text-sm font-bold"><MessageCircle className="w-4 h-4" /> Send via WhatsApp</a>
                  <button onClick={() => setIsSubmitted(false)} className="rounded-full border border-black/10 px-6 py-3.5 text-sm font-bold hover:bg-[#F5F5F2] transition-colors">Submit another</button>
                </div>
              </div>
            ) : (
              <>
                {submitError && (
                  <div className="mb-8 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{submitError}</div>
                )}
                <form onSubmit={handleSubmit} className="space-y-10">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E646C]">Step 1</p>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Vehicle details</h2>
                    <div className="mt-6 grid sm:grid-cols-2 gap-5">
                      <input name="make" className={inputClass} placeholder="Make (e.g. Toyota)" value={formData.make} onChange={handleChange} required />
                      <input name="model" className={inputClass} placeholder="Model (e.g. Fortuner)" value={formData.model} onChange={handleChange} required />
                      <input name="year" type="number" className={inputClass} placeholder="Year (e.g. 2018)" value={formData.year} onChange={handleChange} required />
                      <input name="mileage" className={inputClass} placeholder="Mileage in km (e.g. 75000)" value={formData.mileage} onChange={handleChange} required />
                      <select name="condition" className={inputClass} value={formData.condition} onChange={handleChange}>
                        <option value="Excellent">Excellent — like new</option><option value="Good">Good — normal wear</option><option value="Fair">Fair — needs minor repairs</option>
                      </select>
                      <input name="askingPrice" type="number" className={inputClass} placeholder="Desired price (USD)" value={formData.askingPrice} onChange={handleChange} required />
                    </div>
                  </div>

                  <div className="border-t border-black/5 pt-8">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E646C]">Step 2</p>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Your details</h2>
                    <div className="mt-6 grid sm:grid-cols-2 gap-5">
                      <input name="fullName" className={inputClass} placeholder="Full name" value={formData.fullName} onChange={handleChange} required />
                      <input name="phone" type="tel" className={inputClass} placeholder="Phone / WhatsApp number" value={formData.phone} onChange={handleChange} required />
                    </div>
                    <textarea name="notes" rows="4" className={`${inputClass} mt-5 resize-none`} placeholder="Anything else we should know — features, service history, location..." value={formData.notes} onChange={handleChange} />
                  </div>

                  <button type="submit" disabled={isSending} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0D0F] text-white px-7 py-4 text-sm font-bold hover:bg-[#1a1f24] transition-colors disabled:opacity-60">
                    {isSending ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending enquiry…</> : <>Send enquiry <ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
              </>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
            <div className="rounded-[2rem] bg-[#0B0D0F] text-white p-7">
              <Clock className="w-6 h-6 text-[#C8F542]" />
              <h3 className="mt-4 text-xl font-extrabold tracking-tight">What happens next?</h3>
              <div className="mt-6 space-y-5">
                {['We review the details you send.', 'Our team discusses a fair price with you.', 'We agree the next steps together.'].map((text, i) => (
                  <div key={text} className="flex gap-3">
                    <span className="w-7 h-7 rounded-full bg-white/10 text-[#C8F542] flex items-center justify-center text-xs font-bold shrink-0">{i + 1}</span>
                    <p className="text-sm text-white/65 leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[2rem] bg-white border border-black/5 p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E646C]">Prefer to chat?</p>
              <p className="mt-3 text-sm text-[#5E646C] leading-relaxed">Send the same details straight to our team on WhatsApp.</p>
              <a href={`https://wa.me/263771716547?text=${whatsappMessage}`} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C8F542] text-[#0B0D0F] px-6 py-3.5 text-sm font-bold">Chat on WhatsApp <ArrowRight className="w-4 h-4" /></a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
