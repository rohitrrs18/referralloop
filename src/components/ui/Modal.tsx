import { type ReactNode, useEffect, useRef, useId } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  children,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onEsc);
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onEsc);
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <style>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          background: rgba(2, 6, 23, 0.55);
          backdrop-filter: blur(8px) saturate(120%);
          -webkit-backdrop-filter: blur(8px) saturate(120%);
          animation: modalOverlayIn 0.2s ease-out both;
        }

        .modal-dialog {
          position: relative;
          width: 100%;
          background: #ffffff;
          border-radius: 1.25rem;
          box-shadow:
            0 24px 48px -12px rgba(2, 6, 23, 0.35),
            0 12px 24px -8px rgba(2, 6, 23, 0.18);
          overflow: hidden;
          animation: modalDialogIn 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
          outline: none;
          display: flex;
          flex-direction: column;
        }

        .modal-sm { max-width: 26rem; }
        .modal-md { max-width: 32rem; }
        .modal-lg { max-width: 44rem; }

        /* Header */
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1.25rem 1.5rem 1rem;
          border-bottom: 1px solid #f1f5f9;
        }
        .modal-title {
          margin: 0;
          font-size: 1.0625rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: #0f172a;
          line-height: 1.35;
        }
        .modal-close {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          border-radius: 9999px;
          border: none;
          background: #f8fafc;
          color: #64748b;
          cursor: pointer;
          transition: background-color 0.2s ease, color 0.2s ease, transform 0.12s ease;
          flex-shrink: 0;
        }
        .modal-close:hover {
          background: #f1f5f9;
          color: #0f172a;
        }
        .modal-close:active {
          transform: scale(0.92);
        }
        .modal-close:focus-visible {
          outline: none;
          box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px rgba(45, 212, 191, 0.7);
        }

        /* Body */
        .modal-body {
          padding: 1.25rem 1.5rem 1.5rem;
          color: #475569;
          font-size: 0.9375rem;
          line-height: 1.65;
          max-height: calc(100vh - 12rem);
          overflow-y: auto;
          overscroll-behavior: contain;
        }
        .modal-body::-webkit-scrollbar {
          width: 6px;
        }
        .modal-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .modal-body::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 9999px;
        }
        .modal-body::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }

        /* Footer (optional — renders if children include it) */
        .modal-footer {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 0.625rem;
          padding: 1rem 1.5rem;
          border-top: 1px solid #f1f5f9;
          background: #f8fafc;
        }

        @keyframes modalOverlayIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes modalDialogIn {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          .modal-overlay, .modal-dialog { animation: none; }
          .modal-close { transition: none; }
        }

        /* Mobile: slide up from bottom */
        @media (max-width: 640px) {
          .modal-overlay {
            align-items: flex-end;
            padding: 0;
          }
          .modal-dialog {
            max-width: 100%;
            border-bottom-left-radius: 0;
            border-bottom-right-radius: 0;
            border-top-left-radius: 1.25rem;
            border-top-right-radius: 1.25rem;
            animation: modalSlideUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
          }
          .modal-body {
            max-height: calc(100vh - 8rem);
          }
          @keyframes modalSlideUp {
            from { opacity: 0; transform: translateY(100%); }
            to   { opacity: 1; transform: translateY(0); }
          }
        }
      `}</style>

      <div className="modal-overlay" onClick={onClose} role="presentation">
        <div
          ref={dialogRef}
          className={`modal-dialog modal-${size}`}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
        >
          <div className="modal-header">
            <h3 id={titleId} className="modal-title">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="modal-close"
              aria-label="Close dialog"
            >
              <X size={16} strokeWidth={2.25} />
            </button>
          </div>
          <div className="modal-body">{children}</div>
        </div>
      </div>
    </>
  );
}