import HeroCard from '../HeroCard';
import PremiumBrands from '../PremiumBrands';
import FindMatch from '../FindMatch';
import FeaturedStock from '../FeaturedStock';
import SellCarBanner from '../SellCarBanner';
import WhyChooseUs from '../WhyChooseUs';
import NewsSection from '../NewsSection';
import FAQSection from '../FAQSection';
import Seo from '../Seo';
import { organizationSchema } from '../../utils/organizationSchema';
import { websiteSchema } from '../../utils/seoData';

export default function Home() {
  return (
    <div className="bg-[#F5F5F2] text-[#0B0D0F]">
      <Seo
        title="Breeze CarDealership — Premium Pre-Owned Cars"
        description="Browse hand-picked vehicles, transparent pricing, and trusted service in Gweru, Zimbabwe."
        url="/"
        schema={[organizationSchema, websiteSchema]}
      />
      <HeroCard />
      <PremiumBrands />
      <FindMatch />
      <FeaturedStock />
      <SellCarBanner />
      <WhyChooseUs />
      <NewsSection />
      <FAQSection />
    </div>
  );
}
