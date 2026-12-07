import { useState } from 'react';
import { X, Lock, Mail, Eye, EyeOff, ShieldAlert, ArrowRight, AlertCircle } from 'lucide-react';

export default function AdminLoginModal({ isOpen, onClose, onSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('https://breeze-carsale.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || data.detail || 'Invalid email or password');

      const token = data.access_token || data.token;
      if (token) {
        localStorage.setItem('adminToken', token);
        localStorage.setItem('token', token);
      }

      const userData = {
        email: data.user?.email || data.email || email,
        name: data.user?.name || data.name || email.split('@')[0],
        ...data.user,
      };

      localStorage.setItem('adminUser', JSON.stringify(userData));
      localStorage.setItem('user', JSON.stringify(userData));
      if (onSuccess) onSuccess(userData);
      window.dispatchEvent(new Event('authChange'));
      setEmail('');
      setPassword('');
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = 'w-full rounded-2xl border border-black/10 bg-[#F5F5F2] py-3 pl-11 pr-4 text-sm text-[#0B0D0F] placeholder-[#5E646C]/60 outline-none transition-all focus:border-[#0B0D0F] focus:bg-white focus:ring-4 focus:ring-[#C8F542]/20';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D0F]/55 p-4 backdrop-blur-md">
      <div role="dialog" aria-modal="true" aria-labelledby="admin-login-title" className="admin-modal-in relative w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-white shadow-[0_40px_120px_-20px_rgba(11,13,15,0.55)]" onClick={(e) => e.stopPropagation()}>
        <div className="absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(200,245,66,0.25),transparent_70%)] pointer-events-none" />
        <button type="button" onClick={onClose} aria-label="Close sign in" className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F2] text-[#5E646C] transition-colors hover:bg-[#0B0D0F] hover:text-white">
          <X className="h-4 w-4" />
        </button>

        <div className="relative px-7 pb-6 pt-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0B0D0F] text-white px-3 py-1.5 text-[11px] font-bold tracking-wide">
            <span className="w-5 h-5 rounded-md bg-[#C8F542] text-[#0B0D0F] flex items-center justify-center text-[10px] font-black">B</span>
            Breeze CarDealership Admin
          </div>
          <h2 id="admin-login-title" className="mt-6 text-3xl font-extrabold tracking-tight text-[#0B0D0F]">Welcome back.</h2>
          <p className="mt-2 text-sm text-[#5E646C]">Sign in to manage the Breeze CarDealership inventory.</p>
        </div>

        {errorMessage && (
          <div className="mx-7 mb-2 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 px-7 pb-7">
          <div className="space-y-2">
            <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5E646C]">Email</label>
            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute left-4 h-4 w-4 text-[#5E646C]" />
              <input id="admin-email" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-[0.14em] text-[#5E646C]">Password</label>
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-4 h-4 w-4 text-[#5E646C]" />
              <input id="admin-password" type={showPassword ? 'text' : 'password'} required placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} pr-12`} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-lg text-[#5E646C] transition-colors hover:text-[#0B0D0F]">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={isLoading} className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0B0D0F] px-4 py-3.5 text-sm font-bold text-white transition-all hover:bg-[#1a1f24] disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? <span>Signing in…</span> : <><span>Sign in to dashboard</span><ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" /></>}
          </button>
        </form>

        <div className="flex items-center justify-center gap-2 border-t border-black/5 bg-[#F5F5F2] px-7 py-4 text-[11px] font-semibold text-[#5E646C]">
          <ShieldAlert className="h-3.5 w-3.5" /> Authorized personnel only
        </div>
      </div>
    </div>
  );
}
