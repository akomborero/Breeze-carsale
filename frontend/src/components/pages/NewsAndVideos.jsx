import { useState, useEffect } from 'react';
import { Calendar, Clock, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import Seo from '../Seo';
import PageHero from '../PageHero';
import { breadcrumbSchema } from '../../utils/seoData';

export default function NewsAndVideos() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [mediaArticles, setMediaArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchLiveNews() {
      const formatArticles = (articles) => articles
        .filter((art) => art.urlToImage && art.title && art.url && !art.title.includes('[Removed]') && art.urlToImage.startsWith('http'))
        .map((art, idx) => {
          const textContent = `${art.title || ''} ${art.description || ''} ${art.content || ''}`;
          const wordCount = textContent.trim().split(/\s+/).length;
          const estimatedMinutes = Math.max(1, Math.ceil(wordCount / 200));
          const formattedDate = art.publishedAt
            ? new Date(art.publishedAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase()
            : 'RECENT';
          return {
            id: art.url || String(idx),
            category: art.source?.name ? art.source.name.toUpperCase().slice(0, 20) : 'AUTOMOTIVE',
            title: art.title,
            excerpt: art.description || 'Click to read the full story on the original news source.',
            date: formattedDate,
            readTime: `${estimatedMinutes} MIN READ`,
            image: art.urlToImage,
            featured: idx === 0,
            url: art.url,
          };
        });

      try {
        setLoading(true);
        setError(null);
        const rssUrl = encodeURIComponent('https://www.autocar.co.uk/rss');
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`);
        if (!res.ok) throw new Error('Failed to reach news feed.');
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          const rssArticles = data.items.map((item) => ({
            title: item.title,
            description: item.description?.replace(/<[^>]*>?/gm, '') || item.content?.replace(/<[^>]*>?/gm, ''),
            url: item.link,
            urlToImage: item.thumbnail || item.enclosure?.link || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
            publishedAt: item.pubDate,
            source: { name: data.feed?.title || 'Autocar' },
          }));
          const transformed = formatArticles(rssArticles);
          if (transformed.length > 0) { setMediaArticles(transformed); return; }
        }
        throw new Error('No articles found in news feed.');
      } catch (err) {
        console.error('News feed fetch error:', err);
        setError('Unable to load live articles at this moment.');
      } finally {
        setLoading(false);
      }
    }
    fetchLiveNews();
  }, []);

  const featuredPost = mediaArticles.find((item) => item.featured) || mediaArticles[0];
  const visibleArticles = activeTab === 'ALL' ? mediaArticles.slice(1) : mediaArticles.slice(0, 8);

  return (
    <div className="bg-[#F5F5F2] text-[#0B0D0F]">
      <Seo
        title="News & Updates — Breeze CarDealership"
        description="Latest automotive news, reviews, and updates curated for car buyers and enthusiasts in Zimbabwe."
        url="/news"
        schema={breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'News & Updates', url: '/news' }])}
      />

      <PageHero
        eyebrow="The journal"
        title={<>News & <span className="text-[#5E646C]">updates.</span></>}
        description="Stories, reviews and automotive news for buyers who like to know what is happening beyond the showroom."
        items={[{ name: 'Home', url: '/' }, { name: 'News & Updates', url: '/news' }]}
        actions={
          <div className="flex items-center gap-1 rounded-full bg-white border border-black/5 p-1.5">
            {['ALL', 'LATEST'].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all ${activeTab === tab ? 'bg-[#0B0D0F] text-white' : 'text-[#5E646C] hover:text-[#0B0D0F]'}`}>{tab}</button>
            ))}
          </div>
        }
      />

      <section className="px-5 md:px-8 pb-20 md:pb-28">
        <div className="max-w-[1400px] mx-auto space-y-8">
          {loading ? (
            <div className="bg-white border border-black/5 rounded-[2rem] py-24 flex items-center justify-center gap-3 text-[#5E646C] text-sm font-semibold"><Loader2 className="w-5 h-5 animate-spin text-[#0B0D0F]" /> Fetching the latest automotive news...</div>
          ) : error ? (
            <div className="bg-white border border-black/5 rounded-[2rem] py-20 text-center">
              <AlertCircle className="w-8 h-8 text-[#5E646C] mx-auto" />
              <p className="mt-4 text-lg font-extrabold">{error}</p>
              <p className="mt-2 text-sm text-[#5E646C]">Please check back shortly.</p>
            </div>
          ) : (
            <>
              {featuredPost && (
                <a href={featuredPost.url} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-[2rem] bg-[#0B0D0F] text-white min-h-[420px]">
                  <img src={featuredPost.image} alt={featuredPost.title} className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-[1.03] transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F] via-[#0B0D0F]/80 to-transparent" />
                  <div className="relative max-w-2xl p-8 md:p-14 flex flex-col min-h-[420px] justify-between">
                    <span className="inline-flex w-fit items-center rounded-full bg-[#C8F542] text-[#0B0D0F] px-4 py-2 text-[11px] font-bold uppercase tracking-wider">{featuredPost.category}</span>
                    <div>
                      <h2 className="text-2xl md:text-4xl font-extrabold leading-tight tracking-tight">{featuredPost.title}</h2>
                      <p className="mt-4 text-sm text-white/65 leading-relaxed line-clamp-3">{featuredPost.excerpt}</p>
                      <div className="mt-8 flex items-center gap-5 text-xs text-white/55 font-semibold">
                        <span className="inline-flex items-center gap-2"><Calendar className="w-4 h-4" />{featuredPost.date}</span>
                        <span className="inline-flex items-center gap-2"><Clock className="w-4 h-4" />{featuredPost.readTime}</span>
                        <span className="inline-flex items-center gap-2 text-[#C8F542]">Read story <ArrowRight className="w-4 h-4" /></span>
                      </div>
                    </div>
                  </div>
                </a>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleArticles.map((post) => (
                  <a key={post.id} href={post.url} target="_blank" rel="noopener noreferrer" className="group bg-white border border-black/5 rounded-[1.75rem] overflow-hidden hover:shadow-[0_24px_70px_rgba(11,13,15,0.1)] hover:-translate-y-1 transition-all duration-300 flex flex-col">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#ECEEE9]">
                      <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700" />
                      <span className="absolute top-4 left-4 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-[10px] font-bold uppercase tracking-wider">{post.category}</span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="text-lg font-extrabold leading-snug tracking-tight group-hover:text-[#5E646C] transition-colors line-clamp-2">{post.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#5E646C] line-clamp-3">{post.excerpt}</p>
                      <div className="mt-auto pt-6 flex items-center justify-between text-[11px] font-semibold text-[#5E646C]">
                        <span className="inline-flex items-center gap-2"><Calendar className="w-3.5 h-3.5" />{post.date}</span>
                        <span className="inline-flex items-center gap-2"><Clock className="w-3.5 h-3.5" />{post.readTime}</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
