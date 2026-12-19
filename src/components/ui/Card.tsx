import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export function Card({
  children,
  className,
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <>
      <style>{`
        .card {
          position: relative;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.875rem;
          box-shadow:
            0 1px 2px rgba(15, 23, 42, 0.04),
            0 1px 3px rgba(15, 23, 42, 0.03);
          transition:
            box-shadow 0.25s ease,
            border-color 0.25s ease,
            transform 0.25s ease;
        }
        .card-hover {
          cursor: pointer;
        }
        .card-hover:hover {
          border-color: #cbd5e1;
          box-shadow:
            0 4px 12px rgba(15, 23, 42, 0.08),
            0 2px 4px rgba(15, 23, 42, 0.04);
          transform: translateY(-1px);
        }
        .card-hover:focus-within {
          border-color: #5eead4;
          box-shadow:
            0 0 0 3px rgba(45, 212, 191, 0.18),
            0 4px 12px rgba(15, 23, 42, 0.08);
        }

        .card-header {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid #f1f5f9;
        }
        .card-header:first-child {
          border-top-left-radius: 0.875rem;
          border-top-right-radius: 0.875rem;
        }

        .card-body {
          padding: 1.5rem;
        }
        .card-body:last-child {
          border-bottom-left-radius: 0.875rem;
          border-bottom-right-radius: 0.875rem;
        }

        @media (prefers-reduced-motion: reduce) {
          .card, .card-hover { transition: none; }
          .card-hover:hover { transform: none; }
        }
      `}</style>

      <div className={cn('card', hover && 'card-hover', className)}>
        {children}
      </div>
    </>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <>
      <style>{`
        .card-header {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid #f1f5f9;
        }
        .card-header:first-child {
          border-top-left-radius: 0.875rem;
          border-top-right-radius: 0.875rem;
        }
      `}</style>
      <div className={cn('card-header', className)}>{children}</div>
    </>
  );
}

export function CardBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <>
      <style>{`
        .card-body {
          padding: 1.5rem;
        }
        .card-body:last-child {
          border-bottom-left-radius: 0.875rem;
          border-bottom-right-radius: 0.875rem;
        }
      `}</style>
      <div className={cn('card-body', className)}>{children}</div>
    </>
  );
}