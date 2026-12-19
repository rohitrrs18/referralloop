import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, FileText, Users, Activity, ArrowRight, Sparkles,
  ArrowUpRight, Clock, CheckCircle2, TrendingUp, ShieldCheck,
  ChevronRight, Inbox,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { referralService } from '../services/referralService';
import { facilityService } from '../services/facilityService';
import { supabase } from '../lib/supabase';
import type { Referral, Facility, Profile } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Spinner } from '../components/ui/Spinner';
import { formatDate, timeAgo } from '../lib/utils';

interface AdminStat {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
  hint?: string;
}

export default function AdminDashboard() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [refs, facs, { data: profs }] = await Promise.all([
          referralService.listAll(),
          facilityService.listAll(),
          supabase.from('profiles').select('*'),
        ]);
        setReferrals(refs);
        setFacilities(facs);
        setProfiles(profs ?? []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  const facilityMap = Object.fromEntries(facilities.map((f) => [f.id, f]));
  const completed = referrals.filter((r) => r.status === 'closed').length;
  const pending = referrals.filter(
    (r) => !['closed', 'rejected', 'cancelled'].includes(r.status)
  ).length;

  const primaryStats: AdminStat[] = [
    { label: 'Facilities', value: facilities.length, icon: <Building2 size={17} />, accent: '#0f172a' },
    { label: 'User accounts', value: profiles.length, icon: <Users size={17} />, accent: '#3b82f6' },
    { label: 'Total referrals', value: referrals.length, icon: <FileText size={17} />, accent: '#0d9488' },
    { label: 'Active referrals', value: pending, icon: <Activity size={17} />, accent: '#d97706' },
  ];

  const recent = referrals.slice(0, 10);

  return (
    <DashboardLayout>
      <style>{`
        .ad-wrap { max-width: 76rem; margin: 0 auto; }

        /* ---------- Hero ---------- */
        .ad-hero {
          position: relative;
          overflow: hidden;
          border-radius: 1.25rem;
          padding: 1.5rem 1.75rem;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0d9488 140%);
          color: #ffffff;
          box-shadow: 0 20px 40px -22px rgba(15, 23, 42, 0.4);
          margin-bottom: 1.25rem;
        }
        .ad-hero::before {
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
        .ad-hero-glow {
          position: absolute;
          top: -4rem; right: -3rem;
          width: 14rem; height: 14rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(45,212,191,0.32) 0%, transparent 70%);
          filter: blur(40px);
          pointer-events: none;
        }
        .ad-hero-inner { position: relative; z-index: 1; }
        .ad-hero-top {
          display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem;
        }
        .ad-hero-title {
          font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em;
          line-height: 1.15; display: flex; align-items: center; gap: 0.625rem;
        }
        .ad-hero-sub {
          margin-top: 0.375rem; font-size: 0.8125rem; color: #cbd5e1;
          line-height: 1.5; max-width: 34rem;
        }
        .ad-hero-pill {
          display: inline-flex; align-items: center; gap: 0.375rem;
          padding: 0.375rem 0.75rem; border-radius: 9999px;
          background: rgba(45,212,191,0.16); border: 1px solid rgba(45,212,191,0.35);
          font-size: 0.6875rem; font-weight: 700; color: #5eead4;
          white-space: nowrap; flex-shrink: 0;
          letter-spacing: 0.04em; text-transform: uppercase;
        }

        /* ---------- Stat grid ---------- */
        .ad-stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 0.75rem;
          margin-bottom: 1.25rem;
        }
        @media (min-width: 640px) {
          .ad-stats-grid { grid-template-columns: repeat(4, 1fr); }
        }
        .ad-stat-tile {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 0.875rem;
          padding: 0.875rem 0.875rem 0.75rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
        }
        .ad-stat-tile:hover {
          border-color: #cbd5e1;
          box-shadow: 0 8px 20px -10px rgba(15,23,42,0.15);
          transform: translateY(-1px);
        }
        .ad-stat-top {
          display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.625rem;
        }
        .ad-stat-icon {
          width: 1.875rem; height: 1.875rem; border-radius: 0.5rem;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .ad-stat-label {
          font-size: 0.6875rem; font-weight: 600; color: #64748b;
          letter-spacing: 0.01em; line-height: 1.2;
        }
        .ad-stat-value {
          font-size: 1.5rem; font-weight: 700; color: #0f172a;
          letter-spacing: -0.03em; line-height: 1.1;
        }
        .ad-stat-hint {
          font-size: 0.6875rem; color: #94a3b8; margin-top: 0.25rem;
        }
        .ad-stat-bar {
          position: absolute; bottom: 0; left: 0; right: 0;
          height: 2.5px; opacity: 0.55;
        }

        /* ---------- Section card ---------- */
        .ad-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 1.125rem;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          overflow: hidden;
          margin-bottom: 1rem;
        }
        .ad-card-head {
          display: flex; align-items: center; justify-content: space-between;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #f1f5f9;
          background: linear-gradient(180deg, #fcfdfe 0%, #ffffff 100%);
        }
        .ad-card-head-left {
          display: flex; align-items: center; gap: 0.75rem; min-width: 0;
        }
        .ad-card-icon {
          width: 2rem; height: 2rem; border-radius: 0.5rem;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .ad-card-title {
          font-size: 0.875rem; font-weight: 600; color: #0f172a;
          letter-spacing: -0.01em;
        }
        .ad-card-desc {
          font-size: 0.6875rem; color: #94a3b8; margin-top: 0.0625rem;
        }
        .ad-viewall {
          display: inline-flex; align-items: center; gap: 0.25rem;
          font-size: 0.75rem; font-weight: 600;
          color: #0d9488; text-decoration: none;
          padding: 0.375rem 0.625rem;
          border-radius: 0.5rem;
          transition: background-color 0.18s ease, color 0.18s ease;
          white-space: nowrap;
        }
        .ad-viewall:hover { background: #f0fdfa; color: #0f766e; }

        /* ---------- Activity feed ---------- */
        .ad-feed { display: flex; flex-direction: column; }
        .ad-row {
          display: flex; align-items: center; gap: 0.875rem;
          padding: 0.875rem 1.25rem;
          text-decoration: none;
          color: inherit;
          transition: background-color 0.18s ease;
          border-bottom: 1px solid #f8fafc;
        }
        .ad-row:last-child { border-bottom: none; }
        .ad-row:hover { background: #f8fafc; }
        .ad-row-avatar {
          width: 2.125rem; height: 2.125rem; border-radius: 9999px;
          background: linear-gradient(135deg, #f0fdfa, #ccfbf1);
          border: 1px solid #ccfbf1;
          color: #0d9488;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.6875rem; font-weight: 700;
          flex-shrink: 0;
        }
        .ad-row-content { flex: 1; min-width: 0; }
        .ad-row-top {
          display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;
        }
        .ad-row-name {
          font-size: 0.8125rem; font-weight: 600; color: #0f172a;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ad-row-code {
          font-size: 0.625rem; font-family: ui-monospace, monospace;
          color: #94a3b8; background: #f8fafc;
          padding: 0.0625rem 0.375rem; border-radius: 0.3125rem;
          border: 1px solid #e2e8f0;
        }
        .ad-row-route {
          display: flex; align-items: center; gap: 0.375rem;
          margin-top: 0.3125rem;
          font-size: 0.6875rem; color: #64748b;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ad-row-route-arrow { color: #cbd5e1; flex-shrink: 0; }
        .ad-row-meta {
          display: flex; align-items: center; gap: 0.375rem;
          margin-top: 0.3125rem;
          font-size: 0.6875rem; color: #94a3b8;
        }
        .ad-row-right {
          display: flex; align-items: center; gap: 0.625rem; flex-shrink: 0;
        }
        .ad-row-chevron {
          color: #cbd5e1;
          transition: transform 0.18s ease, color 0.18s ease;
        }
        .ad-row:hover .ad-row-chevron {
          color: #0d9488;
          transform: translateX(2px);
        }

        /* ---------- Quick action cards ---------- */
        .ad-actions {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
        }
        @media (min-width: 640px) {
          .ad-actions { grid-template-columns: 1fr 1fr; }
        }
        .ad-action {
          position: relative;
          overflow: hidden;
          display: flex; align-items: flex-start; gap: 1rem;
          padding: 1.25rem;
          border-radius: 1.125rem;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 2px rgba(15,23,42,0.04);
          text-decoration: none;
          color: inherit;
          transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
        }
        .ad-action:hover {
          border-color: #cbd5e1;
          box-shadow: 0 12px 28px -14px rgba(15,23,42,0.18);
          transform: translateY(-2px);
        }
        .ad-action::after {
          content: '';
          position: absolute;
          top: 0; right: 0;
          width: 6rem; height: 6rem;
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(20,184,166,0.12) 0%, transparent 70%);
          filter: blur(20px);
          pointer-events: none;
        }
        .ad-action-icon {
          width: 2.5rem; height: 2.5rem; border-radius: 0.75rem;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          position: relative; z-index: 1;
        }
        .ad-action-body { position: relative; z-index: 1; flex: 1; min-width: 0; }
        .ad-action-title {
          font-size: 0.875rem; font-weight: 600; color: #0f172a;
          letter-spacing: -0.01em;
          display: flex; align-items: center; gap: 0.375rem;
        }
        .ad-action-desc {
          font-size: 0.75rem; color: #64748b; margin-top: 0.375rem;
          line-height: 1.5;
        }
        .ad-action-arrow {
          position: absolute; top: 1.125rem; right: 1.125rem;
          color: #cbd5e1;
          transition: transform 0.18s ease, color 0.18s ease;
        }
        .ad-action:hover .ad-action-arrow {
          color: #0d9488;
          transform: translate(2px, -2px);
        }

        /* ---------- Empty ---------- */
        .ad-empty {
          display: flex; flex-direction: column; align-items: center; gap: 0.625rem;
          padding: 2.5rem 1.5rem;
          text-align: center;
        }
        .ad-empty-icon {
          width: 2.75rem; height: 2.75rem; border-radius: 0.75rem;
          background: #f8fafc; border: 1px solid #e2e8f0;
          display: flex; align-items: center; justify-content: center;
          color: #94a3b8;
        }
        .ad-empty-title {
          font-size: 0.8125rem; font-weight: 600; color: #334155;
        }
        .ad-empty-desc {
          font-size: 0.75rem; color: #94a3b8;
        }
      `}</style>

      <div className="ad-wrap">
        {/* ---------- Hero ---------- */}
        <div className="ad-hero">
          <div className="ad-hero-glow" />
          <div className="ad-hero-inner">
            <div className="ad-hero-top">
              <div>
                <h1 className="ad-hero-title">
                  <Sparkles size={22} color="#5eead4" />
                  Platform Overview
                </h1>
                <p className="ad-hero-sub">
                  System-wide activity across all facilities, referrals, and user accounts.
                </p>
              </div>
              <div className="ad-hero-pill">
                <ShieldCheck size={12} />
                Admin
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Stat tiles ---------- */}
        <div className="ad-stats-grid">
          {primaryStats.map((s) => (
            <StatTile key={s.label} stat={s} />
          ))}
        </div>

        {/* ---------- Recent activity ---------- */}
        <div className="ad-card">
          <div className="ad-card-head">
            <div className="ad-card-head-left">
              <span className="ad-card-icon" style={{ background: '#ccfbf1', color: '#0d9488' }}>
                <Activity size={15} />
              </span>
              <div>
                <p className="ad-card-title">Recent referral activity</p>
                <p className="ad-card-desc">Latest 10 referrals across the platform</p>
              </div>
            </div>
            <Link to="/admin/referrals" className="ad-viewall">
              View all <ArrowRight size={13} />
            </Link>
          </div>

          <div className="ad-feed">
            {recent.length === 0 ? (
              <div className="ad-empty">
                <span className="ad-empty-icon"><Inbox size={20} /></span>
                <p className="ad-empty-title">No referrals yet</p>
                <p className="ad-empty-desc">
                  Referrals will appear here as clinics create them.
                </p>
              </div>
            ) : (
              recent.map((r) => {
                const from = facilityMap[r.referring_facility_id]?.name ?? '—';
                const to = facilityMap[r.receiving_facility_id]?.name ?? '—';
                const initials = r.patient_name
                  ?.split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase() ?? '?';
                return (
                  <Link key={r.id} to={`/referrals/${r.id}`} className="ad-row">
                    <span className="ad-row-avatar">{initials}</span>

                    <div className="ad-row-content">
                      <div className="ad-row-top">
                        <span className="ad-row-name">{r.patient_name}</span>
                        <span className="ad-row-code">{r.referral_code}</span>
                      </div>
                      <div className="ad-row-route">
                        <span>{from}</span>
                        <ArrowRight size={11} className="ad-row-route-arrow" />
                        <span>{to}</span>
                      </div>
                      <div className="ad-row-meta">
                        <Clock size={11} />
                        <span>{formatDate(r.created_at)} · updated {timeAgo(r.updated_at)}</span>
                      </div>
                    </div>

                    <div className="ad-row-right">
                      <StatusBadge status={r.status} />
                      <ChevronRight size={15} className="ad-row-chevron" />
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* ---------- Quick actions ---------- */}
        <div className="ad-actions">
          <Link to="/admin/facilities" className="ad-action">
            <span className="ad-action-icon" style={{ background: '#ccfbf1', color: '#0d9488' }}>
              <Building2 size={18} />
            </span>
            <div className="ad-action-body">
              <p className="ad-action-title">
                Manage facilities
              </p>
              <p className="ad-action-desc">
                Review, approve, or suspend healthcare facilities on the platform.
              </p>
            </div>
            <ArrowUpRight size={16} className="ad-action-arrow" />
          </Link>

          <Link to="/admin/analytics" className="ad-action">
            <span className="ad-action-icon" style={{ background: '#e0e7ff', color: '#4338ca' }}>
              <TrendingUp size={18} />
            </span>
            <div className="ad-action-body">
              <p className="ad-action-title">
                Platform analytics
              </p>
              <p className="ad-action-desc">
                Completion rates, closure times, and facility-level activity.
              </p>
            </div>
            <ArrowUpRight size={16} className="ad-action-arrow" />
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

/* ---------- Stat tile ---------- */
function StatTile({ stat }: { stat: AdminStat }) {
  return (
    <div className="ad-stat-tile">
      <div className="ad-stat-top">
        <span className="ad-stat-icon" style={{ background: `${stat.accent}14`, color: stat.accent }}>
          {stat.icon}
        </span>
        <span className="ad-stat-label">{stat.label}</span>
      </div>
      <div className="ad-stat-value">{stat.value}</div>
      {stat.hint && <div className="ad-stat-hint">{stat.hint}</div>}
      <div
        className="ad-stat-bar"
        style={{ background: `linear-gradient(90deg, ${stat.accent}, transparent)` }}
      />
    </div>
  );
}