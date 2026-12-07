import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';

const FAQ_CATEGORIES = ['ALL', 'BUYING', 'SELLING', 'VEHICLE DETAILS'];

const FAQ_DATA = [
  { id: 1, category: 'SELLING', question: "How do I know I'm getting a fair price for my car?", answer: 'Send us the details of your vehicle and our team will discuss a price with you directly.' },
  { id: 2, category: 'BUYING', question: 'Can I enquire about a car online?', answer: 'Yes. Browse our inventory and contact us about any vehicle. Our team will confirm availability and explain the next steps.' },
  { id: 3, category: 'VEHICLE DETAILS', question: 'What details are available about a vehicle?', answer: 'Each listing shows the information we hold, such as the year, mileage, transmission and fuel type. Contact us if you would like more detail or to arrange a viewing.' },
  { id: 4, category: 'VEHICLE DETAILS', question: 'How do I arrange payment?', answer: 'Payment arrangements are discussed directly with our team for the vehicle you are interested in. Contact us to find out what applies to a specific listing.' },
  { id: 5, category: 'BUYING', question: 'What documents do I need to purchase a vehicle?', answer: 'Requirements depend on the vehicle and the transaction. Contact our team and we will explain what is needed.' },
  { id: 6, category: 'SELLING', question: 'When will I be paid after selling my car?', answer: 'Timing depends on the vehicle and the completion of the sale. Our team will discuss the next steps with you directly.' },
  { id: 7, category: 'BUYING', question: 'Can I arrange a test drive?', answer: 'Get in touch about the vehicle you are interested in and our team will arrange a viewing where possible.' },
  { id: 8, category: 'VEHICLE DETAILS', question: 'Do vehicles come with a warranty?', answer: 'Details vary by vehicle. Ask our team about a specific listing if you would like to know what applies.' }
];

export default function FAQSection() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [openId, setOpenId] = useState(1);

  const filteredFaqs = activeCategory === 'ALL' ? FAQ_DATA : FAQ_DATA.filter(item => item.category === activeCategory);
  const toggleAccordion = (id) => setOpenId(openId === id ? null : id);

  return (
    <section className="bg-[#F5F5F2] py-20 md:py-28 px-5 md:px-8">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#5E646C] mb-4">FAQ</p>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[0.95] text-[#0B0D0F]">
              Questions,
              <span className="block text-[#5E646C]">answered.</span>
            </h2>
            <p className="mt-6 text-[#5E646C] leading-relaxed max-w-sm">Everything you need to know about buying and selling with Breeze CarDealership.</p>

            <div className="mt-10 bg-[#0B0D0F] text-white rounded-[2rem] p-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8F542] mb-3">Still need help?</p>
              <h3 className="text-2xl font-bold tracking-tight">Talk to our team.</h3>
              <p className="mt-3 text-sm text-white/60 leading-relaxed">Can't find what you're looking for? We're a message away.</p>
              <div className="mt-6 flex flex-col gap-3">
                <a href="https://wa.me/263771716547" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-5 py-3.5 rounded-full bg-[#C8F542] text-[#0B0D0F] font-bold text-sm hover:bg-[#d7fb6a] transition-colors">Chat on WhatsApp</a>
                <a href="mailto:breezecardealership@gmail.com" className="inline-flex items-center justify-center px-5 py-3.5 rounded-full border border-white/15 text-white font-semibold text-sm hover:bg-white/10 transition-colors">Email us</a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="flex flex-wrap gap-2 mb-8">
              {FAQ_CATEGORIES.map((category) => (
                <button key={category} onClick={() => { setActiveCategory(category); setOpenId(null); }} className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all ${activeCategory === category ? 'bg-[#0B0D0F] text-white' : 'bg-white text-[#5E646C] border border-black/5 hover:text-[#0B0D0F] hover:border-black/15'}`}>
                  {category}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div key={faq.id} className={`bg-white border rounded-3xl transition-all duration-300 ${isOpen ? 'border-black/15 shadow-[0_12px_40px_rgba(11,13,15,0.06)]' : 'border-black/5 hover:border-black/10'}`}>
                    <button onClick={() => toggleAccordion(faq.id)} className="w-full text-left px-6 md:px-7 py-5 md:py-6 flex items-center justify-between gap-6">
                      <span className="font-semibold text-[#0B0D0F] text-[0.95rem] md:text-base tracking-tight">{faq.question}</span>
                      <span className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${isOpen ? 'bg-[#C8F542] text-[#0B0D0F]' : 'bg-[#F5F5F2] text-[#0B0D0F]'}`}>
                        {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </span>
                    </button>
                    {isOpen && <div className="px-6 md:px-7 pb-6 text-sm leading-relaxed text-[#5E646C] max-w-3xl">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
