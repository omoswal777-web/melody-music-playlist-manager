import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastNotice } from '../types/music';

interface ToastStackProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-32 md:bottom-24 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'error'
            ? AlertCircle
            : toast.variant === 'info'
              ? Info
              : CheckCircle2;
        const iconColor =
          toast.variant === 'error'
            ? 'text-red-400'
            : toast.variant === 'info'
              ? 'text-zinc-300'
              : 'text-emerald-400';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-[#16161C] border border-white/12 shadow-xl shadow-black/60 text-sm text-zinc-100"
          >
            <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} aria-hidden="true" />
            <span className="flex-1 min-w-0 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
