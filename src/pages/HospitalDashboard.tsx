import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle, ArrowRight, Bell, CheckCircle2, Clock,
  FileText, QrCode, XCircle, CalendarCheck, Sparkles,
  ShieldCheck, ChevronRight, Inbox, Stethoscope,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { referralService } from '../services/referralService';
import { alertService } from '../services/alertService';
import { facilityService } from '../services/facilityService';
import type { Referral, Facility } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { Spinner } from '../components/ui/Spinner';
import { formatDate, timeAgo } from '../lib/utils';

interface DashStat {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
}

export default function HospitalDashboard() {
  const { profile } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [facilities, setFacilities] = useState<Record<string, Facility>>({});
  const [unreviewedAlerts, setUnreviewedAlerts] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!profile?.facility_id) return;
    setLoading(true);
    try {
      const [refs, facs] = await Promise.all([
        referralService.listForHospital(profile.facility_id),
        facilityService.listAll(),
      ]);
      setReferrals(refs);
      setFacilities(Object.fromEntries(facs.map((f) => [f.id, f])));
      await alertService.refreshAlerts(refs);
      const alerts = await alertService.listUnreviewed();
      setUnreviewedAlerts(alerts.length);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [profile?.facility_id]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = {
    new: referrals.filter((r) => r.status === 'sent' || r.status === 'created').length,
    pendingAck: referrals.filter((r) => r.status === 'sent' || r.status === 'created').length,
    accepted: referrals.filter((r) => r.status === 'acknowledged').length,
    scheduled: referrals.filter((r) => r.status === 'appointment_scheduled').length,
    attended: referrals.filter((r) => r.status === 'patient_attended').length,
    completed: referrals.filter((r) =>
      ['consultation_completed', 'feedback_sent', 'closed'].includes(r.status)
    ).length,
    rejected: referrals.filter((r) => r.status === 'rejected').length,
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  const stats: DashStat[] = [
    { label: 'New incoming', value: counts.new, icon: <FileText size={17} />, accent: '#3b82f6' },
    { label: 'Pending acknowledgement', value: counts.pendingAck, icon: <Clock size={17} />, accent: '#d97706' },
    { label: 'Scheduled appointments', value: counts.scheduled, icon: <CalendarCheck size={17} />, accent: '#0f172a' },
    { label: 'Completed consultations', value: counts.completed, icon: <CheckCircle2 size={17} />, accent: '#0d9488' },
  ];

  const newRefs = referrals.filter((r) => r.status === 'sent' || r.status === 'created');
  const rejectedRefs = referrals.filter((r) => r.status === 'rejected');

  return (
    <DashboardLayout>
      <style>{`
        .hd-wrap { max-width: 76rem; margin: 0 auto; }

        /* ---------- Hero ---------- */
        .hd-hero {
          position: relative;
          overflow: hidden;
          border-radius: 1.25rem;
          padding: 1.5rem 1.75rem;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0d9488 140%);
          color: #ffffff;
          box-shadow: 0 20px 40px -22px rgba(15, 23, 42, 0.4);
          margin-bottom: 1.25rem;
        }
        .hd-hero::before {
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
        .hd-hero-glow {
          position: absolute;
          top: -4rem; right: -3rem;
          width: 14rem; height: 14rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(45,212,191,0.32) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .hd-hero-inner { position: relative; z-index: 1; }
        .hd-hero-top {
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 1rem; flex-wrap: wrap;
        }
        .hd-hero-title {
          font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em;
          line-height: 1.15; display: flex; align-items: center; gap: 0.625rem;
        }
        .hd-hero-sub {
          margin-top: 0.375rem; font-size: 0.8125rem; color: #cbd5e1;
          line-height: 1.5;
        }
        .hd-scan-btn {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.625rem 1rem;
          border-radius: 0.625rem;
          font-size: 0.8125rem; font-weight: 600;
          background: #ffffff;
          color: #0f172a;
          border: none;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 0 6px 16px -6px rgba(0, 0, 0, 0.35);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .hd-scan-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.4);
        }

        /* ---------- Stat grid ---------- */
        .hd-stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        @media (min-width: 640px) {
          .hd-stats-grid { grid-template-columns: repeat(4, 1fr); }
        }
        .hd-stat-tile {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.875rem;
          padding: 0.875rem 0.875rem 0.75rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
        }
        .hd-stat-tile:hover {
          border-color: #cbd5e1;
          box-shadow: 0 8px 20px -10px rgba(15,23,42,0.15);
          transform: translateY(-1px);
        }
        .hd-stat-top {
          display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.625rem;
        }
        .hd-stat-icon {
          width: 1.875rem; height: 1.875rem; border-radius: 0.5rem;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .hd-stat-label {
          font-size: 0.6875rem; font-weight: 600; color: #64748b;
          letter-spacing: 0.01em; line-height: 1.2;
        }
        .hd-stat-value {
          font-size: 1.5rem; font-weight: 700; color: #0f172a;
          letter-spacing: -0.03em; line-height: 1.1;
        }
        .hd-stat-bar {
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 2.5px; opacity: 0.55;
        }

        /* ---------- Alert strip ---------- */
        .hd-alert {
          display: flex; align-items: center; gap: 0.875rem;
          padding: 0.875rem 1rem;
          border-radius: 0.875rem;
          background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
          border: 1px solid #fde68a;
          text-decoration: none;
          color: inherit;
          margin-bottom: 1rem;
          transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
          box-shadow: 0 2px 6px -2px rgba(217, 119, 6, 0.15);
        }
        .hd-alert:hover {
          border-color: #fbbf24;
          transform: translateY(-1px);
          box-shadow: 0 8px 18px -8px rgba(217, 119, 6, 0.3);
        }
        .hd-alert-icon {
          width: 2.25rem; height: 2.25rem; border-radius: 0.625rem;
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: #ffffff;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 4px 10px -3px rgba(217, 119, 6, 0.5);
        }
        .hd-alert-body { flex: 1; min-width: 0; }
        .hd-alert-title {
          font-size: 0.8125rem; font-weight: 700; color: #78350f;
          display: flex; align-items: center; gap: 0.375rem;
        }
        .hd-alert-desc {
          font-size: 0.6875rem; color: #92400e; margin-top: 0.125rem;
          line-height: 1.45;
        }
        .hd-alert-arrow {
          color: #b45309;
          transition: transform 0.18s ease;
          flex-shrink: 0;
        }
        .hd-alert:hover .hd-alert-arrow { transform: translateX(3px); }

        /* ---------- Section cards ---------- */
        .hd-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.125rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          overflow: hidden;
          margin-bottom: 1rem;
        }
        .hd-card-head {
          display: flex; align-items: center; justify-content: space-between;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #f1f5f9;
          background: linear-gradient(180deg, #fcfdfe 0%, #ffffff 100%);
        }
        .hd-card-head-left {
          display: flex; align-items: center; gap: 0.75rem; min-width: 0;
        }
        .hd-card-icon {
          width: 2rem; height: 2rem; border-radius: 0.5rem;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .hd-card-title {
          font-size: 0.875rem; font-weight: 600; color: #0f172a;
          letter-spacing: -0.01em;
        }
        .hd-card-desc {
          font-size: 0.6875rem; color: #94a3b8; margin-top: 0.0625rem;
        }
        .hd-card-count {
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 1.375rem; height: 1.375rem;
          padding: 0 0.375rem;
          border-radius: 9999px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          font-size: 0.6875rem; font-weight: 700;
          color: #64748b;
          flex-shrink: 0;
        }

        /* ---------- Referral rows ---------- */
        .hd-feed { display: flex; flex-direction: column; }
        .hd-row {
          display: flex; align-items: center; gap: 0.875rem;
          padding: 0.875rem 1.25rem;
          text-decoration: none;
          color: inherit;
          border-bottom: 1px solid #f8fafc;
          transition: background-color 0.18s ease;
        }
        .hd-row:last-child { border-bottom: none; }
        .hd-row:hover { background: #f8fafc; }
        .hd-row-avatar {
          width: 2.125rem; height: 2.125rem; border-radius: 9999px;
          background: linear-gradient(135deg, #f0fdfa, #ccfbf1);
          border: 1px solid #ccfbf1;
          color: #0d9488;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.6875rem; font-weight: 700;
          flex-shrink: 0;
        }
        .hd-row-content { flex: 1; min-width: 0; }
        .hd-row-top {
          display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;
        }
        .hd-row-name {
          font-size: 0.8125rem; font-weight: 600; color: #0f172a;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .hd-row-code {
          font-size: 0.625rem; font-family: ui-monospace, monospace;
          color: #94a3b8; background: #f8fafc;
          padding: 0.0625rem 0.375rem; border-radius: 0.3125rem;
          border: 1px solid #e2e8f0;
        }
        .hd-row-meta {
          display: flex; align-items: center; gap: 0.375rem;
          margin-top: 0.3125rem;
          font-size: 0.6875rem; color: #64748b;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .hd-row-meta-sub {
          display: flex; align-items: center; gap: 0.375rem;
          margin-top: 0.3125rem;
          font-size: 0.6875rem; color: #94a3b8;
        }
        .hd-row-right {
          display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0;
        }
        .hd-row-chevron {
          color: #cbd5e1;
          transition: transform 0.18s ease, color 0.18s ease;
        }
        .hd-row:hover .hd-row-chevron {
          color: #0d9488;
          transform: translateX(2px);
        }

        /* ---------- Two-column layout ---------- */
        .hd-cols {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        @media (min-width: 1024px) {
          .hd-cols { grid-template-columns: 1fr 1fr; }
        }

        /* ---------- Empty ---------- */
        .hd-empty {
          display: flex; flex-direction: column; align-items: center; gap: 0.5rem;
          padding: 2.25rem 1.5rem;
          text-align: center;
        }
        .hd-empty-icon {
          width: 2.5rem; height: 2.5rem; border-radius: 0.75rem;
          background: #f8fafc; border: 1px solid #e2e8f0;
          display: flex; align-items: center; justify-content: center;
          color: #94a3b8;
        }
        .hd-empty-title {
          font-size: 0.8125rem; font-weight: 600; color: #334155;
        }
        .hd-empty-desc {
          font-size: 0.6875rem; color: #94a3b8;
        }
      `}</style>

      <div className="hd-wrap">
        {/* ---------- Hero ---------- */}
        <div className="hd-hero">
          <div className="hd-hero-glow" />
          <div className="hd-hero-inner">
            <div className="hd-hero-top">
              <div>
                <h1 className="hd-hero-title">
                  <Sparkles size={22} color="#5eead4" />
                  Hospital Dashboard
                </h1>
                <p className="hd-hero-sub">
                  {profile?.full_name}, manage incoming referrals and coordinate follow-up.
                </p>
              </div>
              <Link to="/scan" className="hd-scan-btn">
                <QrCode size={15} />
                Scan QR code
              </Link>
            </div>
          </div>
        </div>

        {/* ---------- Stat tiles ---------- */}
        <div className="hd-stats-grid">
          {stats.map((s) => (
            <div key={s.label} className="hd-stat-tile">
              <div className="hd-stat-top">
                <span
                  className="hd-stat-icon"
                  style={{ background: `${s.accent}14`, color: s.accent }}
                >
                  {s.icon}
                </span>
                <span className="hd-stat-label">{s.label}</span>
              </div>
              <div className="hd-stat-value">{s.value}</div>
              <div
                className="hd-stat-bar"
                style={{ background: `linear-gradient(90deg, ${s.accent}, transparent)` }}
              />
            </div>
          ))}
        </div>

        {/* ---------- Alert strip ---------- */}
        {unreviewedAlerts > 0 && (
          <Link to="/hospital/alerts" className="hd-alert">
            <span className="hd-alert-icon"><Bell size={17} /></span>
            <div className="hd-alert-body">
              <p className="hd-alert-title">
                {unreviewedAlerts} alert{unreviewedAlerts === 1 ? '' : 's'} need review
              </p>
              <p className="hd-alert-desc">
                Referrals stalled at various stages — click to coordinate follow-up.
              </p>
            </div>
            <ArrowRight size={17} className="hd-alert-arrow" />
          </Link>
        )}

        {/* ---------- New / Rejected columns ---------- */}
        <div className="hd-cols">
          <div className="hd-card">
            <div className="hd-card-head">
              <div className="hd-card-head-left">
                <span className="hd-card-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
                  <Inbox size={15} />
                </span>
                <div>
                  <p className="hd-card-title">New incoming referrals</p>
                  <p className="hd-card-desc">Awaiting acknowledgement</p>
                </div>
              </div>
              <span className="hd-card-count">{counts.new}</span>
            </div>
            <div className="hd-feed">
              {newRefs.length === 0 ? (
                <div className="hd-empty">
                  <span className="hd-empty-icon"><CheckCircle2 size={18} /></span>
                  <p className="hd-empty-title">No new referrals</p>
                  <p className="hd-empty-desc">You are all caught up.</p>
                </div>
              ) : (
                newRefs.map((r) => (
                  <ReferralRow key={r.id} referral={r} facilities={facilities} />
                ))
              )}
            </div>
          </div>

          <div className="hd-card">
            <div className="hd-card-head">
              <div className="hd-card-head-left">
                <span className="hd-card-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>
                  <XCircle size={15} />
                </span>
                <div>
                  <p className="hd-card-title">Rejected referrals</p>
                  <p className="hd-card-desc">Declined by your facility</p>
                </div>
              </div>
              <span className="hd-card-count">{counts.rejected}</span>
            </div>
            <div className="hd-feed">
              {rejectedRefs.length === 0 ? (
                <div className="hd-empty">
                  <span className="hd-empty-icon"><CheckCircle2 size={18} /></span>
                  <p className="hd-empty-title">No rejected referrals</p>
                  <p className="hd-empty-desc">Nothing has been declined.</p>
                </div>
              ) : (
                rejectedRefs.map((r) => (
                  <ReferralRow key={r.id} referral={r} facilities={facilities} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* ---------- All active referrals ---------- */}
        <div className="hd-card">
          <div className="hd-card-head">
            <div className="hd-card-head-left">
              <span className="hd-card-icon" style={{ background: '#ccfbf1', color: '#0d9488' }}>
                <Stethoscope size={15} />
              </span>
              <div>
                <p className="hd-card-title">All active referrals</p>
                <p className="hd-card-desc">Everything currently in your facility's pipeline</p>
              </div>
            </div>
            <span className="hd-card-count">{referrals.length}</span>
          </div>
          <div className="hd-feed">
            {referrals.length === 0 ? (
              <div className="hd-empty">
                <span className="hd-empty-icon"><Inbox size={18} /></span>
                <p className="hd-empty-title">No referrals yet</p>
                <p className="hd-empty-desc">
                  Referrals sent to your facility will appear here.
                </p>
              </div>
            ) : (
              referrals.map((r) => (
                <ReferralRow key={r.id} referral={r} facilities={facilities} />
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ---------- Referral row ---------- */
function ReferralRow({
  referral: r,
  facilities,
}: {
  referral: Referral;
  facilities: Record<string, Facility>;
}) {
  const initials = r.patient_name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  return (
    <Link to={`/referrals/${r.id}`} className="hd-row">
      <span className="hd-row-avatar">{initials}</span>

      <div className="hd-row-content">
        <div className="hd-row-top">
          <span className="hd-row-name">{r.patient_name}</span>
          <span className="hd-row-code">{r.referral_code}</span>
          <PriorityBadge priority={r.priority} />
        </div>
        <div className="hd-row-meta">
          <span>From {facilities[r.referring_facility_id]?.name ?? '—'}</span>
          <span>·</span>
          <span>{r.department}</span>
        </div>
        <div className="hd-row-meta-sub">
          <Clock size={11} />
          <span>Created {formatDate(r.created_at)} · updated {timeAgo(r.updated_at)}</span>
        </div>
      </div>

      <div className="hd-row-right">
        <StatusBadge status={r.status} />
        <ChevronRight size={15} className="hd-row-chevron" />
      </div>
    </Link>
  );
}