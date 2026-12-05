import HeroCard from '../HeroCard';
import FindMatch from '../FindMatch';
import WhyChooseUs from '../WhyChooseUs';
import FeaturedStock from '../FeaturedStock';
import NewsSection from '../NewsSection';
import FAQSection from '../FAQSection';
import Seo from '../Seo';
import { organizationSchema } from '../../utils/organizationSchema';
import { websiteSchema } from '../../utils/seoData';

export default function Home() {
  return (
    <div className="bg-[#F5F5F2] text-[#0B0D0F]">
      <Seo
        title="Breeze CarSale — Premium Pre-Owned Cars"
        description="Browse hand-picked vehicles, transparent pricing, and trusted service in Harare, Zimbabwe."
        url="/"
        schema={[organizationSchema, websiteSchema]}
      />
      <HeroCard />
      <FindMatch />
      <FeaturedStock />
      <WhyChooseUs />
      <NewsSection />
      <FAQSection />
    </div>
  );
}
