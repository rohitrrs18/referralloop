export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <>
      <style>{`
        .spinner-wrap {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
        }
        .spinner-svg {
          color: #14b8a6;
          animation: spinnerRotate 0.75s linear infinite;
          flex-shrink: 0;
        }
        .spinner-sm { width: 1rem; height: 1rem; }
        .spinner-md { width: 2rem; height: 2rem; }
        .spinner-lg { width: 3rem; height: 3rem; }

        .spinner-track {
          opacity: 0.2;
        }
        .spinner-arc {
          opacity: 0.9;
        }

        @keyframes spinnerRotate {
          to { transform: rotate(360deg); }
        }

        /* Reduced motion: gentle pulse instead of spin */
        @media (prefers-reduced-motion: reduce) {
          .spinner-svg {
            animation: spinnerPulse 1.4s ease-in-out infinite;
          }
          @keyframes spinnerPulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.45; }
          }
        }
      `}</style>

      <div className="spinner-wrap" role="status" aria-live="polite" aria-label="Loading">
        <svg
          className={`spinner-svg spinner-${size}`}
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="spinner-track"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3.5"
          />
          <path
            className="spinner-arc"
            fill="currentColor"
            d="M12 2a10 10 0 0 1 10 10h-3.5a6.5 6.5 0 0 0-6.5-6.5V2z"
          />
        </svg>
      </div>
    </>
  );
}