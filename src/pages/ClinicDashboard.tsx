import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle, ArrowRight, Bell, CheckCircle2, ClipboardPlus,
  Clock, FileText, TrendingUp, Activity, Plus, MapPin,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { referralService } from '../services/referralService';
import { alertService } from '../services/alertService';
import { facilityService } from '../services/facilityService';
import type { Referral, Facility } from '../types';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { formatDate, timeAgo } from '../lib/utils';

export default function ClinicDashboard() {
  const { profile } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [facilities, setFacilities] = useState<Record<string, Facility>>({});
  const [unreviewedAlerts, setUnreviewedAlerts] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!profile?.facility_id) return;
    setLoading(true);
    try {
      const [refs, facs, alerts] = await Promise.all([
        referralService.listForClinic(profile.facility_id),
        facilityService.listAll(),
        alertService.listUnreviewed(),
      ]);
      setReferrals(refs);
      setFacilities(Object.fromEntries(facs.map((f) => [f.id, f])));
      await alertService.refreshAlerts(refs);
      const refreshed = await alertService.listUnreviewed();
      setUnreviewedAlerts(refreshed.length);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [profile?.facility_id]);

  useEffect(() => {
    load();
  }, [load]);

  const total = referrals.length;
  const pending = referrals.filter((r) => !['closed', 'rejected', 'cancelled'].includes(r.status)).length;
  const completed = referrals.filter((r) => r.status === 'closed').length;
  const rejected = referrals.filter((r) => r.status === 'rejected').length;

  const pct = (n: number) => (total === 0 ? 0 : Math.round((n / total) * 100));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  if (loading) {
    return (
      <DashboardLayout>
        <div className="dash-loading">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <style>{`
        /* ============================================================
           DASHBOARD LAYOUT
           ============================================================ */
        .dash-wrap {
          max-width: 80rem;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        @media (min-width: 768px) {
          .dash-wrap { gap: 1.5rem; }
        }
        .dash-loading {
          min-height: 50vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ============================================================
           COMMAND HEADER (dark card)
           ============================================================ */
        .cmd-header {
          position: relative;
          overflow: hidden;
          border-radius: 1.25rem;
          background: linear-gradient(135deg, #0f172a 0%, #131c31 55%, #0b1220 100%);
          color: #ffffff;
          padding: 1.5rem 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        @media (min-width: 768px) {
          .cmd-header {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            padding: 1.75rem 2rem;
            gap: 2rem;
          }
        }
        .cmd-header::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: radial-gradient(80% 90% at 20% 40%, black, transparent 100%);
          -webkit-mask-image: radial-gradient(80% 90% at 20% 40%, black, transparent 100%);
          pointer-events: none;
        }
        .cmd-glow {
          position: absolute;
          border-radius: 9999px;
          filter: blur(70px);
          pointer-events: none;
        }
        .cmd-glow-1 {
          top: -5rem; right: 10%;
          width: 16rem; height: 16rem;
          background: rgba(20, 184, 166, 0.26);
        }
        .cmd-glow-2 {
          bottom: -6rem; left: 5%;
          width: 14rem; height: 14rem;
          background: rgba(45, 212, 191, 0.12);
        }
        .cmd-left {
          position: relative;
          z-index: 1;
          min-width: 0;
        }
        .cmd-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.6875rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #5eead4;
          margin-bottom: 0.5rem;
        }
        .cmd-title {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: 1.15;
        }
        @media (min-width: 768px) {
          .cmd-title { font-size: 1.875rem; }
        }
        .cmd-title span {
          display: block;
          background: linear-gradient(95deg, #5eead4 0%, #2dd4bf 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        .cmd-sub {
          margin: 0.625rem 0 0;
          font-size: 0.8125rem;
          line-height: 1.55;
          color: #94a3b8;
          max-width: 30rem;
        }
        .cmd-actions {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 0.625rem;
          flex-shrink: 0;
          flex-wrap: wrap;
        }
        .cmd-new-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6875rem 1.125rem;
          border-radius: 0.75rem;
          background: #14b8a6;
          color: #ffffff;
          font-size: 0.8125rem;
          font-weight: 600;
          text-decoration: none;
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: 0 4px 14px rgba(20, 184, 166, 0.35);
          transition: background-color 0.18s ease, transform 0.12s ease, box-shadow 0.18s ease;
        }
        .cmd-new-btn:hover {
          background: #2dd4bf;
          box-shadow: 0 6px 20px rgba(20, 184, 166, 0.45);
        }
        .cmd-new-btn:active {
          transform: translateY(1px);
        }
        .cmd-ghost-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.6875rem 0.9375rem;
          border-radius: 0.75rem;
          background: rgba(255, 255, 255, 0.06);
          color: #e2e8f0;
          font-size: 0.8125rem;
          font-weight: 500;
          text-decoration: none;
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: background-color 0.18s ease, border-color 0.18s ease;
        }
        .cmd-ghost-btn:hover {
          background: rgba(255, 255, 255, 0.12);
          border-color: rgba(255, 255, 255, 0.2);
        }

        /* ============================================================
           FLOW BAR (unique segmented stats)
           ============================================================ */
        .flow-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.25rem;
          padding: 1.25rem;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }
        @media (min-width: 768px) {
          .flow-card { padding: 1.5rem; }
        }
        .flow-top {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .flow-title {
          font-size: 0.8125rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #64748b;
          margin: 0;
        }
        .flow-total {
          font-size: 0.8125rem;
          color: #64748b;
        }
        .flow-total strong {
          font-size: 1.25rem;
          font-weight: 800;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
          margin-right: 0.25rem;
        }
        .flow-bar {
          display: flex;
          height: 0.75rem;
          border-radius: 9999px;
          overflow: hidden;
          background: #f1f5f9;
          gap: 2px;
        }
        .flow-seg {
          height: 100%;
          border-radius: 9999px;
          transition: width 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          min-width: 0;
        }
        .flow-seg-completed { background: #14b8a6; }
        .flow-seg-pending   { background: #f59e0b; }
        .flow-seg-rejected  { background: #ef4444; }

        .flow-legend {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-top: 1.125rem;
        }
        @media (min-width: 640px) {
          .flow-legend { grid-template-columns: repeat(4, 1fr); gap: 1rem; }
        }
        .flow-stat {
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }
        .flow-stat-dot {
          width: 0.625rem;
          height: 0.625rem;
          border-radius: 9999px;
          flex-shrink: 0;
        }
        .flow-stat-body { min-width: 0; }
        .flow-stat-val {
          font-size: 1.125rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
          line-height: 1.2;
        }
        .flow-stat-label {
          font-size: 0.6875rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: #94a3b8;
          line-height: 1.2;
          margin-top: 0.125rem;
        }
        .flow-stat-pct {
          font-size: 0.6875rem;
          color: #64748b;
          margin-left: 0.25rem;
          font-weight: 500;
        }

        /* ============================================================
           ALERT RIBBON
           ============================================================ */
        .alert-ribbon {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.9375rem 1.125rem;
          border-radius: 1rem;
          background: #fffbeb;
          border: 1px solid #fde68a;
          text-decoration: none;
          overflow: hidden;
          transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
        }
        .alert-ribbon::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: #f59e0b;
        }
        .alert-ribbon:hover {
          background: #fef3c7;
          border-color: #fcd34d;
          box-shadow: 0 4px 12px rgba(245, 158, 11, 0.12);
        }
        .alert-icon {
          position: relative;
          width: 2.25rem;
          height: 2.25rem;
          border-radius: 0.625rem;
          background: #fef3c7;
          color: #b45309;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .alert-icon::after {
          content: '';
          position: absolute;
          top: -2px;
          right: -2px;
          width: 0.5rem;
          height: 0.5rem;
          border-radius: 9999px;
          background: #f59e0b;
          animation: alertPing 1.8s ease-in-out infinite;
        }
        @keyframes alertPing {
          0%, 100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.5); }
          50%      { box-shadow: 0 0 0 5px rgba(245, 158, 11, 0); }
        }
        .alert-body {
          flex: 1;
          min-width: 0;
        }
        .alert-title {
          margin: 0;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #78350f;
        }
        .alert-sub {
          margin: 0.1875rem 0 0;
          font-size: 0.75rem;
          color: #92400e;
          line-height: 1.4;
        }
        .alert-arrow {
          color: #b45309;
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        .alert-ribbon:hover .alert-arrow {
          transform: translateX(3px);
        }

        /* ============================================================
           REFERRALS PANEL
           ============================================================ */
        .ref-panel {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.25rem;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        }
        .ref-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #f1f5f9;
        }
        @media (min-width: 768px) {
          .ref-head { padding: 1.125rem 1.5rem; }
        }
        .ref-head-left {
          display: flex;
          align-items: center;
          gap: 0.625rem;
        }
        .ref-head-icon {
          width: 1.875rem;
          height: 1.875rem;
          border-radius: 0.5rem;
          background: #f0fdfa;
          color: #0d9488;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ref-head-title {
          margin: 0;
          font-size: 0.875rem;
          font-weight: 700;
          color: #0f172a;
          letter-spacing: -0.01em;
        }
        .ref-head-count {
          font-size: 0.75rem;
          color: #64748b;
          font-weight: 500;
        }
        .ref-analytics-link {
          display: inline-flex;
          align-items: center;
          gap: 0.3125rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: #0d9488;
          text-decoration: none;
          padding: 0.375rem 0.625rem;
          border-radius: 0.5rem;
          transition: background-color 0.18s ease, color 0.18s ease;
          white-space: nowrap;
        }
        .ref-analytics-link:hover {
          background: #f0fdfa;
          color: #0f766e;
        }

        .ref-list {
          display: flex;
          flex-direction: column;
        }
        .ref-row {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.9375rem 1.25rem;
          text-decoration: none;
          color: inherit;
          border-bottom: 1px solid #f8fafc;
          transition: background-color 0.18s ease;
        }
        @media (min-width: 768px) {
          .ref-row { padding: 1rem 1.5rem; gap: 1rem; }
        }
        .ref-row:last-child { border-bottom: none; }
        .ref-row:hover { background: #f8fafc; }

        .ref-avatar {
          width: 2.25rem;
          height: 2.25rem;
          border-radius: 0.625rem;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8125rem;
          font-weight: 700;
          flex-shrink: 0;
          letter-spacing: -0.02em;
        }
        .ref-avatar-high    { background: #fee2e2; color: #b91c1c; }
        .ref-avatar-medium  { background: #fef3c7; color: #b45309; }
        .ref-avatar-low     { background: #e0f2fe; color: #0369a1; }
        .ref-avatar-default { background: #f1f5f9; color: #475569; }

        .ref-main {
          flex: 1;
          min-width: 0;
        }
        .ref-topline {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .ref-name {
          margin: 0;
          font-size: 0.875rem;
          font-weight: 600;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 16rem;
        }
        .ref-code {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 0.6875rem;
          color: #94a3b8;
          background: #f8fafc;
          padding: 0.125rem 0.375rem;
          border-radius: 0.3125rem;
          border: 1px solid #f1f5f9;
        }
        .ref-meta {
          margin: 0.3125rem 0 0;
          font-size: 0.75rem;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 0.375rem;
          flex-wrap: wrap;
          line-height: 1.4;
        }
        .ref-meta-sep {
          color: #cbd5e1;
        }
        .ref-facility {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          color: #475569;
          font-weight: 500;
        }
        .ref-times {
          margin: 0.1875rem 0 0;
          font-size: 0.6875rem;
          color: #94a3b8;
        }
        .ref-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.375rem;
          flex-shrink: 0;
        }
        .ref-chevron {
          color: #cbd5e1;
          display: none;
          transition: transform 0.18s ease, color 0.18s ease;
        }
        @media (min-width: 640px) {
          .ref-chevron { display: block; }
        }
        .ref-row:hover .ref-chevron {
          color: #14b8a6;
          transform: translateX(2px);
        }

        @media (prefers-reduced-motion: reduce) {
          .flow-seg, .ref-row, .alert-ribbon, .cmd-new-btn, .cmd-ghost-btn, .ref-chevron {
            transition: none;
          }
          .alert-icon::after { animation: none; }
        }
      `}</style>

      <div className="dash-wrap">
        {/* ================= COMMAND HEADER ================= */}
        <div className="cmd-header">
          <div className="cmd-glow cmd-glow-1" />
          <div className="cmd-glow cmd-glow-2" />

          <div className="cmd-left">
            <div className="cmd-eyebrow">
              <Activity size={13} />
              Clinic overview
            </div>
            <h1 className="cmd-title">
              {greeting}, {firstName}.
              <span>Here's your referral pulse.</span>
            </h1>
            <p className="cmd-sub">
              Track every referral you've sent, spot stalled cases early, and close the loop with receiving facilities.
            </p>
          </div>

          <div className="cmd-actions">
            <Link to="/clinic/analytics" className="cmd-ghost-btn">
              <TrendingUp size={15} />
              Analytics
            </Link>
            <Link to="/clinic/referrals/new" className="cmd-new-btn">
              <Plus size={16} />
              New referral
            </Link>
          </div>
        </div>

        {/* ================= FLOW BAR ================= */}
        <div className="flow-card">
          <div className="flow-top">
            <p className="flow-title">Referral flow</p>
            <span className="flow-total">
              <strong>{total}</strong>
              total referral{total === 1 ? '' : 's'}
            </span>
          </div>

          <div className="flow-bar" role="img" aria-label={`${completed} completed, ${pending} pending, ${rejected} rejected`}>
            {total > 0 && (
              <>
                <div
                  className="flow-seg flow-seg-completed"
                  style={{ width: `${pct(completed)}%` }}
                />
                <div
                  className="flow-seg flow-seg-pending"
                  style={{ width: `${pct(pending)}%` }}
                />
                <div
                  className="flow-seg flow-seg-rejected"
                  style={{ width: `${pct(rejected)}%` }}
                />
              </>
            )}
          </div>

          <div className="flow-legend">
            <div className="flow-stat">
              <span className="flow-stat-dot" style={{ background: '#0f172a' }} />
              <div className="flow-stat-body">
                <div className="flow-stat-val">
                  {total}
                  <span className="flow-stat-pct">100%</span>
                </div>
                <div className="flow-stat-label">Total</div>
              </div>
            </div>

            <div className="flow-stat">
              <span className="flow-stat-dot" style={{ background: '#f59e0b' }} />
              <div className="flow-stat-body">
                <div className="flow-stat-val">
                  {pending}
                  <span className="flow-stat-pct">{pct(pending)}%</span>
                </div>
                <div className="flow-stat-label">Pending</div>
              </div>
            </div>

            <div className="flow-stat">
              <span className="flow-stat-dot" style={{ background: '#14b8a6' }} />
              <div className="flow-stat-body">
                <div className="flow-stat-val">
                  {completed}
                  <span className="flow-stat-pct">{pct(completed)}%</span>
                </div>
                <div className="flow-stat-label">Completed</div>
              </div>
            </div>

            <div className="flow-stat">
              <span className="flow-stat-dot" style={{ background: '#ef4444' }} />
              <div className="flow-stat-body">
                <div className="flow-stat-val">
                  {rejected}
                  <span className="flow-stat-pct">{pct(rejected)}%</span>
                </div>
                <div className="flow-stat-label">Rejected</div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= ALERT RIBBON ================= */}
        {unreviewedAlerts > 0 && (
          <Link to="/clinic/alerts" className="alert-ribbon">
            <div className="alert-icon">
              <Bell size={16} />
            </div>
            <div className="alert-body">
              <p className="alert-title">
                {unreviewedAlerts} referral alert{unreviewedAlerts === 1 ? '' : 's'} need review
              </p>
              <p className="alert-sub">
                Stalled referrals detected — review to coordinate follow-up.
              </p>
            </div>
            <ArrowRight size={17} className="alert-arrow" />
          </Link>
        )}

        {/* ================= REFERRALS PANEL ================= */}
        <div className="ref-panel">
          <div className="ref-head">
            <div className="ref-head-left">
              <div className="ref-head-icon">
                <FileText size={15} />
              </div>
              <h2 className="ref-head-title">Recent referrals</h2>
              <span className="ref-head-count">· {Math.min(referrals.length, 10)} shown</span>
            </div>
            <Link to="/clinic/analytics" className="ref-analytics-link">
              <TrendingUp size={13} />
              View analytics
            </Link>
          </div>

          {referrals.length === 0 ? (
            <EmptyState
              title="No referrals yet"
              description="Create your first referral to send a patient to a receiving hospital."
              action={
                <Link to="/clinic/referrals/new">
                  <Button variant="primary">
                    <ClipboardPlus size={16} className="mr-2" />
                    Create referral
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="ref-list">
              {referrals.slice(0, 10).map((r) => {
                const initial = (r.patient_name || '?').trim().charAt(0).toUpperCase();
                const avatarMap: Record<string, string> = {
                  high: 'ref-avatar-high',
                  urgent: 'ref-avatar-high',
                  medium: 'ref-avatar-medium',
                  normal: 'ref-avatar-medium',
                  low: 'ref-avatar-low',
                };
                const avatarClass = avatarMap[String(r.priority)] ?? 'ref-avatar-default';

                return (
                  <Link key={r.id} to={`/referrals/${r.id}`} className="ref-row">
                    <div className={`ref-avatar ${avatarClass}`}>{initial}</div>

                    <div className="ref-main">
                      <div className="ref-topline">
                        <p className="ref-name">{r.patient_name}</p>
                        <span className="ref-code">{r.referral_code}</span>
                        <PriorityBadge priority={r.priority} />
                      </div>
                      <p className="ref-meta">
                        <span>{r.department}</span>
                        <span className="ref-meta-sep">·</span>
                        <span className="ref-facility">
                          <MapPin size={11} />
                          {facilities[r.receiving_facility_id]?.name ?? '—'}
                        </span>
                      </p>
                      <p className="ref-times">
                        Created {formatDate(r.created_at)} · updated {timeAgo(r.updated_at)}
                      </p>
                    </div>

                    <div className="ref-right">
                      <StatusBadge status={r.status} />
                    </div>

                    <ArrowRight size={15} className="ref-chevron" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}