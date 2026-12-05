import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => { if (event.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B0D0F]/55 p-4 backdrop-blur-md" onClick={onCancel}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message" className="admin-modal-in relative w-full max-w-md rounded-[2rem] border border-black/5 bg-white p-7 shadow-[0_40px_120px_-20px_rgba(11,13,15,0.55)]" onClick={(event) => event.stopPropagation()}>
        <button type="button" onClick={onCancel} aria-label="Cancel" className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F2] text-[#5E646C] transition-colors hover:bg-[#0B0D0F] hover:text-white">
          <X className="h-4 w-4" />
        </button>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 id="confirm-dialog-title" className="mt-5 text-2xl font-extrabold tracking-tight text-[#0B0D0F]">{title}</h2>
        <p id="confirm-dialog-message" className="mt-2 text-sm leading-relaxed text-[#5E646C]">{message}</p>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="inline-flex items-center justify-center rounded-2xl border border-black/10 bg-white px-5 py-3 text-sm font-bold text-[#0B0D0F] transition-colors hover:bg-[#F5F5F2]">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} className="inline-flex items-center justify-center rounded-2xl bg-red-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
