import type { InputHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, X } from 'lucide-react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string | null;
  leadingIcon?: ReactNode;
  onClear?: () => void;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  leadingIcon,
  onClear,
  containerClassName = '',
  className = '',
  id,
  value,
  ...rest
}: InputProps) {
  const showClear = Boolean(onClear && typeof value === 'string' && value.length > 0);

  return (
    <div className={`w-full ${containerClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-zinc-200 mb-2"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leadingIcon && (
          <span
            className="pointer-events-none absolute left-3.5 text-zinc-400 flex items-center"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          id={id}
          value={value}
          aria-invalid={Boolean(error)}
          className={`w-full h-10 bg-[#121216] border rounded-lg text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 ${
            leadingIcon ? 'pl-10' : 'pl-3.5'
          } ${showClear ? 'pr-9' : 'pr-3.5'} ${
            error
              ? 'border-red-500/60 focus:border-red-400 focus:ring-red-500/30'
              : 'border-white/10 hover:border-white/15'
          } ${className}`}
          {...rest}
        />
        {showClear && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear input"
            className="absolute right-2.5 p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-xs text-red-400"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
