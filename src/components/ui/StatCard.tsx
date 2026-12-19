import type { ReactNode } from 'react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  hint?: string;
  accent?: 'navy' | 'teal' | 'amber' | 'red' | 'blue';
}

export function StatCard({ label, value, icon, hint, accent = 'navy' }: StatCardProps) {
  return (
    <>
      <style>{`
        .stat-card {
          position: relative;
          padding: 1.25rem;
          overflow: hidden;
        }
        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--stat-accent-bar, #0f172a);
          opacity: 0.9;
        }

        .stat-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .stat-main {
          flex: 1 1 auto;
          min-width: 0;
        }
        .stat-label {
          margin: 0;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #64748b;
          letter-spacing: 0.01em;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .stat-value {
          margin: 0.5rem 0 0;
          font-size: 1.625rem;
          font-weight: 700;
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
        }
        .stat-hint {
          margin: 0.375rem 0 0;
          font-size: 0.75rem;
          color: #64748b;
          line-height: 1.4;
        }

        .stat-icon {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: 0.625rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: transform 0.25s ease;
        }
        .stat-card:hover .stat-icon {
          transform: scale(1.06);
        }

        /* ---------- Accents (set both icon bg/text and top bar) ---------- */
        .stat-accent-navy  { background: #e0e7ff; color: #1e3a8a; --stat-accent-bar: #1e3a8a; }
        .stat-accent-teal  { background: #ccfbf1; color: #0f766e; --stat-accent-bar: #14b8a6; }
        .stat-accent-amber { background: #fef3c7; color: #b45309; --stat-accent-bar: #f59e0b; }
        .stat-accent-red   { background: #fee2e2; color: #b91c1c; --stat-accent-bar: #ef4444; }
        .stat-accent-blue  { background: #dbeafe; color: #1d4ed8; --stat-accent-bar: #3b82f6; }

        @media (prefers-reduced-motion: reduce) {
          .stat-icon { transition: none; }
          .stat-card:hover .stat-icon { transform: none; }
        }
      `}</style>

      <Card className={`stat-card stat-accent-${accent}`} hover>
        <div className="stat-row">
          <div className="stat-main">
            <p className="stat-label">{label}</p>
            <p className="stat-value">{value}</p>
            {hint && <p className="stat-hint">{hint}</p>}
          </div>
          {icon && (
            <div className={`stat-icon stat-accent-${accent}`}>{icon}</div>
          )}
        </div>
      </Card>
    </>
  );
}