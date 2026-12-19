import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <>
      <style>{`
        .btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          border-radius: 0.75rem;
          border: 1px solid transparent;
          cursor: pointer;
          user-select: none;
          white-space: nowrap;
          line-height: 1;
          letter-spacing: -0.01em;
          transition:
            background-color 0.18s ease,
            border-color 0.18s ease,
            color 0.18s ease,
            box-shadow 0.18s ease,
            transform 0.1s ease;
        }
        .btn:focus-visible {
          outline: none;
          box-shadow:
            0 0 0 2px #ffffff,
            0 0 0 4px rgba(20, 184, 166, 0.7);
        }
        .btn:active:not(:disabled) {
          transform: translateY(1px);
        }
        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        /* ---------- Sizes ---------- */
        .btn-sm {
          padding: 0.4375rem 0.75rem;
          font-size: 0.8125rem;
          gap: 0.375rem;
          border-radius: 0.625rem;
        }
        .btn-md {
          padding: 0.5625rem 1rem;
          font-size: 0.875rem;
          gap: 0.5rem;
        }
        .btn-lg {
          padding: 0.8125rem 1.5rem;
          font-size: 0.9375rem;
          gap: 0.5rem;
          border-radius: 0.875rem;
        }

        /* ---------- Variants ---------- */
        .btn-primary {
          background: #0f172a;
          color: #ffffff;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.2);
        }
        .btn-primary:hover:not(:disabled) {
          background: #1e293b;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.22);
        }

        .btn-secondary {
          background: #0d9488;
          color: #ffffff;
          box-shadow: 0 1px 2px rgba(13, 148, 136, 0.28);
        }
        .btn-secondary:hover:not(:disabled) {
          background: #14b8a6;
          box-shadow: 0 4px 12px rgba(20, 184, 166, 0.32);
        }

        .btn-ghost {
          background: transparent;
          color: #475569;
        }
        .btn-ghost:hover:not(:disabled) {
          background: #f1f5f9;
          color: #0f172a;
        }

        .btn-danger {
          background: #dc2626;
          color: #ffffff;
          box-shadow: 0 1px 2px rgba(220, 38, 38, 0.28);
        }
        .btn-danger:hover:not(:disabled) {
          background: #ef4444;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.32);
        }

        .btn-outline {
          background: #ffffff;
          color: #334155;
          border-color: #cbd5e1;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
        }
        .btn-outline:hover:not(:disabled) {
          background: #f8fafc;
          border-color: #94a3b8;
          color: #0f172a;
        }

        /* ---------- Loading spinner ---------- */
        .btn-spinner {
          animation: btnSpin 0.7s linear infinite;
          flex-shrink: 0;
        }
        @keyframes btnSpin {
          to { transform: rotate(360deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .btn { transition: none; }
          .btn-spinner { animation: none; }
        }
      `}</style>

      <button
        className={cn('btn', `btn-${variant}`, `btn-${size}`, className)}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...rest}
      >
        {loading && (
          <svg
            className="btn-spinner"
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="3"
              strokeOpacity="0.25"
            />
            <path
              fill="currentColor"
              d="M12 2a10 10 0 0 1 10 10h-3a7 7 0 0 0-7-7V2z"
              fillOpacity="0.9"
            />
          </svg>
        )}
        {children}
      </button>
    </>
  );
}