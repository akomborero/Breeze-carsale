import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function Toast({ message, type = 'error', onClose, duration = 4000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => { onClose(); }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const isError = type === 'error';
  const isSuccess = type === 'success';
  const iconStyle = isError ? 'bg-red-50 text-red-500' : isSuccess ? 'bg-[#C8F542]/20 text-[#0B0D0F]' : 'bg-[#F5F5F2] text-[#5E646C]';

  return (
    <div className="admin-toast fixed bottom-6 right-6 z-[60] w-full max-w-sm px-2">
      <div className="flex items-start gap-3 rounded-[1.25rem] border border-black/5 bg-white/95 backdrop-blur-xl p-4 shadow-[0_24px_60px_-18px_rgba(11,13,15,0.35)]">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
          {isError && <AlertCircle className="h-4 w-4" />}
          {isSuccess && <CheckCircle2 className="h-4 w-4" />}
          {!isError && !isSuccess && <Info className="h-4 w-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5E646C]">{isError ? 'Error' : isSuccess ? 'Success' : 'Notice'}</p>
          <p className="mt-1 text-sm leading-snug text-[#0B0D0F] font-medium">{message}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Dismiss notification" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#5E646C] transition-colors hover:bg-[#F5F5F2] hover:text-[#0B0D0F]">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
