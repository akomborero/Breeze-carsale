import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import AdminLoginModal from './AdminLoginModal';

const navItems = [
  { to: '/cars', label: 'Inventory' },
  { to: '/sell', label: 'Sell' },
  { to: '/news', label: 'Journal' },
  { to: '/about', label: 'About' },
];

export default function Navbar({ isAuthenticated, user, onLogin, onLogout, isLoginOpen, setIsLoginOpen }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const displayName = user?.email || user?.user?.email || user?.name || user?.username || 'Admin';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#F5F5F2]/85 backdrop-blur-xl border-b border-black/5' : 'bg-[#F5F5F2]/60 backdrop-blur-md border-b border-transparent'}`}>
        <nav className="max-w-[1400px] mx-auto px-5 md:px-8 h-20 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <span className="w-10 h-10 rounded-xl bg-[#0B0D0F] text-[#C8F542] flex items-center justify-center font-black text-lg tracking-tight group-hover:scale-105 transition-transform">B</span>
            <div className="leading-none">
              <div className="text-[1.35rem] font-extrabold tracking-tight text-[#0B0D0F]">Breeze <span className="text-[#5E646C]">CarDealership</span></div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5E646C] mt-0.5">Zimbabwe</div>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1 bg-white/70 border border-black/5 rounded-full px-2 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `px-4 py-2 rounded-full text-sm font-semibold transition-all ${isActive ? 'bg-[#0B0D0F] text-white' : 'text-[#3A3F45] hover:text-[#0B0D0F] hover:bg-black/5'}`}
              >
                {item.label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <NavLink
                to="/admin/inventory"
                className={({ isActive }) => `px-4 py-2 rounded-full text-sm font-semibold transition-all ${isActive ? 'bg-[#0B0D0F] text-white' : 'text-[#3A3F45] hover:text-[#0B0D0F] hover:bg-black/5'}`}
              >
                Admin
              </NavLink>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#5E646C]">Hi, <span className="font-semibold text-[#0B0D0F]">{displayName}</span></span>
                <button onClick={onLogout} className="text-sm font-semibold text-[#0B0D0F] hover:text-[#5E646C] transition-colors">Sign out</button>
              </div>
            ) : (
              <button onClick={() => setIsLoginOpen(true)} className="text-sm font-semibold text-[#0B0D0F] px-4 py-2 rounded-full hover:bg-black/5 transition-colors">
                Sign in
              </button>
            )}
            <Link to="/cars" className="inline-flex items-center gap-2 bg-[#0B0D0F] text-white text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-[#1a1f24] transition-colors shadow-[0_8px_24px_rgba(11,13,15,0.18)]">
              Browse cars <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden w-11 h-11 rounded-full border border-black/10 bg-white flex items-center justify-center text-[#0B0D0F]" aria-label="Toggle menu">
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>

        {mobileMenuOpen && (
          <div className="md:hidden px-5 pb-5 animate-fade-in">
            <div className="bg-white border border-black/5 rounded-3xl p-4 shadow-[0_20px_60px_rgba(0,0,0,0.08)] space-y-1">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `block px-4 py-3 rounded-2xl text-sm font-semibold ${isActive ? 'bg-[#0B0D0F] text-white' : 'text-[#0B0D0F] hover:bg-black/5'}`}>
                  {item.label}
                </NavLink>
              ))}
              {isAuthenticated && (
                <NavLink to="/admin/inventory" className={({ isActive }) => `block px-4 py-3 rounded-2xl text-sm font-semibold ${isActive ? 'bg-[#0B0D0F] text-white' : 'text-[#0B0D0F] hover:bg-black/5'}`}>
                  Manage Inventory
                </NavLink>
              )}
              <div className="pt-3 mt-2 border-t border-black/5 flex gap-2">
                {isAuthenticated ? (
                  <button onClick={onLogout} className="flex-1 px-4 py-3 rounded-2xl text-sm font-semibold border border-black/10">Sign out</button>
                ) : (
                  <button onClick={() => { setIsLoginOpen(true); setMobileMenuOpen(false); }} className="flex-1 px-4 py-3 rounded-2xl text-sm font-semibold border border-black/10">Sign in</button>
                )}
                <Link to="/cars" className="flex-1 px-4 py-3 rounded-2xl text-sm font-semibold bg-[#0B0D0F] text-white text-center">Browse cars</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <AdminLoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} onSuccess={onLogin} />
    </>
  );
}
