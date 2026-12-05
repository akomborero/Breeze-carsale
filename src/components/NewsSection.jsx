import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function NewsSection() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNews() {
      // NewsAPI credentials must never ship in the client bundle.
      // This feed is keyless; see NEWS_FEED_SETUP.md for the server-side option.
      try {
        const rssUrl = encodeURIComponent('https://www.autocar.co.uk/rss');
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`);
        const data = await res.json();
        if (data.items) {
          const formattedArticles = data.items.map((item) => ({
            title: item.title,
            url: item.link,
            urlToImage: item.thumbnail || item.enclosure?.link || 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
            source: { name: data.feed?.title || 'Autocar' },
          }));
          setNews(formattedArticles);
        }
      } catch (e) {
        console.error('News feed fetch failed:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchNews();
  }, []);

  const validNews = news.filter((article) => article?.urlToImage && article?.title && article?.url && !article.title.includes('[Removed]') && article.urlToImage.startsWith('http'));
  const gridArticles = validNews.slice(0, 4);
  const trendingArticles = validNews.slice(4, 9);
  const featuredArticle = validNews[9] || validNews[0];

  return (
    <section id="news" className="bg-[#0B0D0F] text-white py-20 md:py-28 px-5 md:px-8 scroll-mt-20">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8F542] mb-4">The Journal</p>
            <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[0.95]">
              News, reviews
              <span className="block text-white/45">& automotive culture.</span>
            </h2>
          </div>
          <div className="flex items-center gap-3 text-sm text-white/55">
            <span className="w-2 h-2 rounded-full bg-[#C8F542] animate-pulse" />
            Live feed
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-white/50 font-semibold text-sm animate-pulse">Loading automotive news...</div>
        ) : validNews.length === 0 ? (
          <div className="py-20 text-center border border-white/10 rounded-[2rem] text-white/50 font-semibold text-sm">No live automotive news available right now.</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {gridArticles.map((article, index) => (
                  <a href={article.url} target="_blank" rel="noopener noreferrer" key={index} className="group relative rounded-[1.75rem] overflow-hidden bg-[#161A1E] border border-white/5 block">
                    <div className="aspect-[16/10] overflow-hidden">
                      <img src={article.urlToImage} alt={article.title} className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 opacity-90 group-hover:opacity-100" />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0F] via-[#0B0D0F]/10 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-[11px] font-bold text-white/90">{article.source?.name}</span>
                    </div>
                    <div className="absolute bottom-0 p-5 md:p-6">
                      <h3 className="text-white font-bold text-base md:text-lg leading-snug tracking-tight line-clamp-2 group-hover:text-[#C8F542] transition-colors">{article.title}</h3>
                    </div>
                  </a>
                ))}
              </div>

              {featuredArticle && (
                <a href={featuredArticle.url} target="_blank" rel="noopener noreferrer" className="group relative block rounded-[2rem] overflow-hidden border border-white/5 min-h-[280px]">
                  <img src={featuredArticle.urlToImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-[1.03] transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D0F] via-[#0B0D0F]/85 to-[#0B0D0F]/30" />
                  <div className="relative p-8 md:p-12 max-w-2xl">
                    <span className="text-[#C8F542] font-bold text-xs uppercase tracking-[0.24em]">Featured story</span>
                    <h3 className="mt-4 text-2xl md:text-4xl font-extrabold tracking-tight leading-tight line-clamp-3">{featuredArticle.title}</h3>
                    <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white group-hover:text-[#C8F542] transition-colors">
                      Read full story <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                </a>
              )}
            </div>

            <div className="lg:col-span-4 bg-[#14181C] border border-white/5 rounded-[2rem] p-7 md:p-8 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xs font-bold uppercase tracking-[0.24em] text-white/45">Trending now</h3>
              </div>
              <div className="space-y-0 divide-y divide-white/8 flex-1">
                {trendingArticles.map((article, i) => (
                  <a href={article.url} target="_blank" rel="noopener noreferrer" key={i} className="py-5 flex gap-4 group first:pt-0">
                    <span className="text-sm font-bold text-[#C8F542]/70 tabular-nums pt-0.5">0{i + 1}</span>
                    <p className="text-sm font-medium text-white/80 leading-snug group-hover:text-white transition-colors line-clamp-2">{article.title}</p>
                  </a>
                ))}
              </div>
              <Link to="/news" className="mt-8 inline-flex items-center justify-center gap-2 w-full px-5 py-4 rounded-full bg-white text-[#0B0D0F] font-bold text-sm hover:bg-[#C8F542] transition-colors">
                See all news <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
