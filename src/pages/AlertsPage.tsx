import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle2, Bell, Clock, ArrowRight,
  ShieldAlert, Sparkles, Inbox, ChevronRight,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { alertService } from '../services/alertService';
import { referralService } from '../services/referralService';
import type { ReferralAlert, Referral } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { timeAgo, STATUS_LABELS } from '../lib/utils';

const ALERT_META: Record<string, { label: string; color: string; bg: string; border: string }> = {
  stale_acknowledgement: { label: 'Stale acknowledgement', color: '#b45309', bg: '#fef3c7', border: '#fde68a' },
  stale_appointment:     { label: 'Stale appointment',     color: '#b45309', bg: '#fef3c7', border: '#fde68a' },
  no_feedback:           { label: 'No feedback',           color: '#b45309', bg: '#fef3c7', border: '#fde68a' },
  stalled_referral:      { label: 'Stalled referral',      color: '#b45309', bg: '#fef3c7', border: '#fde68a' },
};

export default function AlertsPage() {
  const { profile } = useAuth();
  const [alerts, setAlerts] = useState<ReferralAlert[]>([]);
  const [referrals, setReferrals] = useState<Record<string, Referral>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      let refs: Referral[] = [];
      if (profile?.role === 'clinic' && profile.facility_id) {
        refs = await referralService.listForClinic(profile.facility_id);
      } else if (profile?.role === 'hospital' && profile.facility_id) {
        refs = await referralService.listForHospital(profile.facility_id);
      } else if (profile?.role === 'admin') {
        refs = await referralService.listAll();
      }
      await alertService.refreshAlerts(refs);
      const all = await alertService.listUnreviewed();
      const visibleIds = new Set(refs.map((r) => r.id));
      const filtered = all.filter((a) => visibleIds.has(a.referral_id));
      setAlerts(filtered);
      setReferrals(Object.fromEntries(refs.map((r) => [r.id, r])));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.role, profile?.facility_id]);

  async function review(id: string) {
    if (!profile) return;
    setBusyId(id);
    try {
      await alertService.markReviewed(id, profile.id);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <style>{`
        .al-wrap { max-width: 56rem; margin: 0 auto; }

        /* ---------- Hero ---------- */
        .al-hero {
          position: relative;
          overflow: hidden;
          border-radius: 1.25rem;
          padding: 1.5rem 1.75rem;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #b45309 140%);
          color: #ffffff;
          box-shadow: 0 20px 40px -22px rgba(15, 23, 42, 0.4);
          margin-bottom: 1.25rem;
        }
        .al-hero::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
          background-size: 32px 32px;
          mask-image: radial-gradient(80% 70% at 80% 20%, black, transparent 100%);
          -webkit-mask-image: radial-gradient(80% 70% at 80% 20%, black, transparent 100%);
          pointer-events: none;
        }
        .al-hero-glow {
          position: absolute;
          top: -4rem; right: -3rem;
          width: 14rem; height: 14rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(251, 191, 36, 0.32) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .al-hero-inner { position: relative; z-index: 1; }
        .al-hero-top {
          display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem;
        }
        .al-hero-title {
          font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em;
          line-height: 1.15; display: flex; align-items: center; gap: 0.625rem;
        }
        .al-hero-sub {
          margin-top: 0.375rem; font-size: 0.8125rem; color: #cbd5e1; line-height: 1.5;
          max-width: 34rem;
        }
        .al-hero-pill {
          display: inline-flex; align-items: center; gap: 0.375rem;
          padding: 0.375rem 0.75rem; border-radius: 9999px;
          background: rgba(251, 191, 36, 0.16); border: 1px solid rgba(251, 191, 36, 0.35);
          font-size: 0.6875rem; font-weight: 700; color: #fcd34d;
          white-space: nowrap; flex-shrink: 0;
          letter-spacing: 0.04em; text-transform: uppercase;
        }
        .al-hero-pill-dot {
          width: 0.4375rem; height: 0.4375rem; border-radius: 9999px;
          background: #fbbf24;
          box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.2);
        }

        /* ---------- Summary strip ---------- */
        .al-summary {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        @media (min-width: 640px) {
          .al-summary { grid-template-columns: repeat(3, 1fr); }
        }
        .al-summary-tile {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.875rem;
          padding: 0.875rem 1rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
        }
        .al-summary-label {
          font-size: 0.6875rem; font-weight: 600; color: #64748b;
          letter-spacing: 0.01em;
        }
        .al-summary-value {
          font-size: 1.375rem; font-weight: 700; color: #0f172a;
          letter-spacing: -0.03em; line-height: 1.1; margin-top: 0.375rem;
        }
        .al-summary-bar {
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 2.5px; opacity: 0.6;
        }

        /* ---------- Section header ---------- */
        .al-section-head {
          display: flex; align-items: center; gap: 0.625rem;
          padding: 0.25rem 0.125rem 0.75rem;
          font-size: 0.8125rem; font-weight: 600; color: #334155;
        }
        .al-section-icon {
          width: 1.75rem; height: 1.75rem; border-radius: 0.5rem;
          display: flex; align-items: center; justify-content: center;
          background: #fef3c7; color: #b45309;
        }

        /* ---------- Alert card ---------- */
        .al-card {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          margin-bottom: 0.75rem;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
        }
        .al-card:hover {
          border-color: #cbd5e1;
          box-shadow: 0 12px 28px -14px rgba(15,23,42,0.18);
          transform: translateY(-1px);
        }
        .al-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; bottom: 0;
          width: 3px;
          background: linear-gradient(180deg, #f59e0b, #d97706);
        }
        .al-card-inner {
          display: flex; align-items: flex-start; gap: 1rem;
          padding: 1rem 1rem 1rem 1.25rem;
        }
        .al-card-icon {
          width: 2.25rem; height: 2.25rem; border-radius: 0.625rem;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          color: #b45309;
          flex-shrink: 0;
          box-shadow: 0 2px 6px -1px rgba(217, 119, 6, 0.25);
        }
        .al-card-content { flex: 1; min-width: 0; }
        .al-card-top {
          display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;
        }
        .al-patient-link {
          font-size: 0.875rem; font-weight: 600; color: #0f172a;
          text-decoration: none; transition: color 0.18s ease;
        }
        .al-patient-link:hover { color: #0d9488; }
        .al-code {
          font-size: 0.6875rem; font-family: ui-monospace, monospace;
          color: #94a3b8; background: #f8fafc;
          padding: 0.125rem 0.375rem; border-radius: 0.3125rem;
          border: 1px solid #e2e8f0;
        }
        .al-badge {
          display: inline-flex; align-items: center; gap: 0.25rem;
          padding: 0.1875rem 0.5rem; border-radius: 9999px;
          font-size: 0.625rem; font-weight: 700;
          letter-spacing: 0.04em; text-transform: uppercase;
        }
        .al-reason {
          font-size: 0.8125rem; color: #334155; margin-top: 0.5rem;
          line-height: 1.5;
        }
        .al-recommended {
          display: flex; align-items: flex-start; gap: 0.5rem;
          margin-top: 0.625rem; padding: 0.5rem 0.625rem;
          border-radius: 0.5rem;
          background: #f8fafc;
          border: 1px solid #f1f5f9;
          font-size: 0.75rem; color: #475569; line-height: 1.5;
        }
        .al-recommended-label {
          font-weight: 700; color: #0f172a; flex-shrink: 0;
        }
        .al-meta {
          display: flex; align-items: center; gap: 0.375rem;
          margin-top: 0.625rem;
          font-size: 0.6875rem; color: #94a3b8;
          flex-wrap: wrap;
        }
        .al-meta-dot { opacity: 0.5; }
        .al-meta strong { color: #475569; font-weight: 600; }

        /* ---------- Action ---------- */
        .al-actions {
          display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem;
          flex-shrink: 0;
        }
        .al-btn-review {
          display: inline-flex; align-items: center; gap: 0.375rem;
          padding: 0.5rem 0.875rem;
          border-radius: 0.5rem;
          font-size: 0.75rem; font-weight: 600;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          color: #334155;
          cursor: pointer;
          transition: all 0.18s ease;
          font-family: inherit;
          white-space: nowrap;
        }
        .al-btn-review:hover {
          background: #0f172a;
          border-color: #0f172a;
          color: #ffffff;
        }
        .al-btn-review:disabled { opacity: 0.6; cursor: not-allowed; }
        .al-view-link {
          display: inline-flex; align-items: center; gap: 0.25rem;
          font-size: 0.6875rem; font-weight: 600;
          color: #0d9488; text-decoration: none;
          transition: color 0.18s ease;
        }
        .al-view-link:hover { color: #0f766e; }

        /* ---------- Spinner ---------- */
        .al-spin {
          width: 0.75rem; height: 0.75rem;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: currentColor;
          border-radius: 9999px;
          animation: alSpin 0.7s linear infinite;
        }
        @keyframes alSpin { to { transform: rotate(360deg); } }

        @media (max-width: 640px) {
          .al-card-inner { flex-direction: column; }
          .al-actions { flex-direction: row; align-items: center; width: 100%; justify-content: space-between; }
        }
      `}</style>

      <div className="al-wrap">
        {/* ---------- Hero ---------- */}
        <div className="al-hero">
          <div className="al-hero-glow" />
          <div className="al-hero-inner">
            <div className="al-hero-top">
              <div>
                <h1 className="al-hero-title">
                  <ShieldAlert size={22} color="#fcd34d" />
                  Referral alerts
                </h1>
                <p className="al-hero-sub">
                  Rule-based monitoring highlights stalled referrals for human follow-up.
                  Review each alert and act on the recommended next step.
                </p>
              </div>
              <div className="al-hero-pill">
                <span className="al-hero-pill-dot" />
                {alerts.length} unresolved
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Summary strip ---------- */}
        <div className="al-summary">
          <div className="al-summary-tile">
            <p className="al-summary-label">Total alerts</p>
            <p className="al-summary-value">{alerts.length}</p>
            <div className="al-summary-bar" style={{ background: 'linear-gradient(90deg, #f59e0b, transparent)' }} />
          </div>
          <div className="al-summary-tile">
            <p className="al-summary-label">Needs attention</p>
            <p className="al-summary-value">{alerts.length}</p>
            <div className="al-summary-bar" style={{ background: 'linear-gradient(90deg, #d97706, transparent)' }} />
          </div>
          <div className="al-summary-tile">
            <p className="al-summary-label">Reviewed today</p>
            <p className="al-summary-value">—</p>
            <div className="al-summary-bar" style={{ background: 'linear-gradient(90deg, #0d9488, transparent)' }} />
          </div>
        </div>

        {/* ---------- Alerts list ---------- */}
        {alerts.length === 0 ? (
          <div style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '1rem',
            boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
          }}>
            <EmptyState
              title="All clear"
              description="All referrals are progressing normally. New alerts will appear here automatically."
              icon={<CheckCircle2 size={24} />}
            />
          </div>
        ) : (
          <>
            <div className="al-section-head">
              <span className="al-section-icon"><Bell size={14} /></span>
              Unresolved alerts
              <span style={{ color: '#94a3b8', fontWeight: 500 }}>
                · {alerts.length}
              </span>
            </div>

            {alerts.map((a) => {
              const r = referrals[a.referral_id];
              const meta = ALERT_META[a.alert_type] ?? {
                label: a.alert_type.replace(/_/g, ' '),
                color: '#b45309', bg: '#fef3c7', border: '#fde68a',
              };
              const isBusy = busyId === a.id;
              return (
                <div key={a.id} className="al-card">
                  <div className="al-card-inner">
                    <div className="al-card-icon">
                      <AlertTriangle size={17} />
                    </div>

                    <div className="al-card-content">
                      <div className="al-card-top">
                        <Link to={`/referrals/${a.referral_id}`} className="al-patient-link">
                          {r?.patient_name ?? 'Unknown patient'}
                        </Link>
                        {r && <span className="al-code">{r.referral_code}</span>}
                        <span
                          className="al-badge"
                          style={{ color: meta.color, background: meta.bg, border: `1px solid ${meta.border}` }}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <p className="al-reason">{a.reason}</p>

                      <div className="al-recommended">
                        <span className="al-recommended-label">Recommended:</span>
                        <span>{a.recommended_action}</span>
                      </div>

                      <div className="al-meta">
                        <Clock size={12} />
                        <span>{timeAgo(a.created_at)}</span>
                        {r && (
                          <>
                            <span className="al-meta-dot">·</span>
                            <span>Current status:</span>
                            <strong>{STATUS_LABELS[r.status] ?? r.status}</strong>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="al-actions">
                      <button
                        className="al-btn-review"
                        onClick={() => review(a.id)}
                        disabled={isBusy}
                      >
                        {isBusy ? (
                          <>
                            <span className="al-spin" />
                            Saving…
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={14} />
                            Mark reviewed
                          </>
                        )}
                      </button>
                      <Link to={`/referrals/${a.referral_id}`} className="al-view-link">
                        View referral <ChevronRight size={12} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}