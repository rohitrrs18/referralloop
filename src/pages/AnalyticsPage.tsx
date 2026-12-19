import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from 'recharts';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../contexts/AuthContext';
import { referralService } from '../services/referralService';
import { facilityService } from '../services/facilityService';
import { computeAnalytics, type Analytics } from '../services/analyticsService';
import type { Referral } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { STATUS_LABELS } from '../lib/utils';
import {
  CheckCircle2, Clock, TrendingUp, FileText, XCircle, AlertCircle,
  Activity, MessageSquare, BarChart3, PieChart as PieIcon, Building2,
  ArrowUpRight, Sparkles,
} from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  created: '#cbd5e1', sent: '#60a5fa', acknowledged: '#3b82f6',
  appointment_scheduled: '#818cf8', patient_attended: '#f59e0b',
  consultation_completed: '#f97316', feedback_sent: '#14b8a6',
  closed: '#0d9488', rejected: '#ef4444', cancelled: '#94a3b8',
};

interface MiniStat {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
  hint?: string;
}

export default function AnalyticsPage() {
  const { profile } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        let refs: Referral[] = [];
        if (profile?.role === 'clinic' && profile.facility_id) {
          refs = await referralService.listForClinic(profile.facility_id);
        } else if (profile?.role === 'hospital' && profile.facility_id) {
          refs = await referralService.listForHospital(profile.facility_id);
        } else if (profile?.role === 'admin') {
          refs = await referralService.listAll();
        }
        const facs = await facilityService.listAll();
        const facNames = Object.fromEntries(facs.map((f) => [f.id, f.name]));
        setAnalytics(computeAnalytics(refs, facNames));
      } finally {
        setLoading(false);
      }
    })();
  }, [profile?.role, profile?.facility_id]);

  if (loading || !analytics) {
    return (
      <DashboardLayout>
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (analytics.total === 0) {
    return (
      <DashboardLayout>
        <style>{sharedStyles}</style>
        <div className="an-wrap">
          <div className="an-hero">
            <div className="an-hero-glow" />
            <div className="an-hero-inner">
              <h1 className="an-hero-title">
                <Sparkles size={22} color="#5eead4" />
                Analytics
              </h1>
              <p className="an-hero-sub">Statistics computed from live referral data.</p>
            </div>
          </div>
          <div className="an-card">
            <EmptyState
              title="No data yet"
              description="Analytics will appear here as soon as referrals are created."
              icon={<Activity size={24} />}
            />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const statusData = analytics.byStatus
    .filter((s) => s.count > 0)
    .map((s) => ({ name: STATUS_LABELS[s.status] ?? s.status, value: s.count, status: s.status }));

  const primaryStats: MiniStat[] = [
    { label: 'Total referrals', value: analytics.total, icon: <FileText size={17} />, accent: '#0f172a' },
    {
      label: 'Completed', value: analytics.completed, icon: <CheckCircle2 size={17} />,
      accent: '#0d9488', hint: `${(analytics.completionRate * 100).toFixed(1)}% completion rate`,
    },
    { label: 'Pending', value: analytics.pending, icon: <Clock size={17} />, accent: '#d97706' },
    { label: 'Rejected', value: analytics.rejected, icon: <XCircle size={17} />, accent: '#dc2626' },
  ];

  const secondaryStats: MiniStat[] = [
    {
      label: 'Acknowledgement rate', value: `${(analytics.ackRate * 100).toFixed(1)}%`,
      icon: <TrendingUp size={17} />, accent: '#3b82f6',
    },
    {
      label: 'Feedback completion', value: `${(analytics.feedbackRate * 100).toFixed(1)}%`,
      icon: <MessageSquare size={17} />, accent: '#0d9488',
    },
    {
      label: 'Avg closure time',
      value: analytics.avgClosureHours > 0 ? `${(analytics.avgClosureHours / 24).toFixed(1)}d` : '—',
      icon: <Clock size={17} />, accent: '#475569',
    },
    { label: 'Unresolved', value: analytics.unresolved, icon: <AlertCircle size={17} />, accent: '#d97706' },
  ];

  return (
    <DashboardLayout>
      <style>{sharedStyles}</style>

      <div className="an-wrap">
        {/* ---------- Hero ---------- */}
        <div className="an-hero">
          <div className="an-hero-glow" />
          <div className="an-hero-inner">
            <div className="an-hero-top">
              <div>
                <h1 className="an-hero-title">
                  <Sparkles size={22} color="#5eead4" />
                  Analytics
                </h1>
                <p className="an-hero-sub">Statistics computed from live referral data.</p>
              </div>
              <div className="an-hero-pill">
                <ArrowUpRight size={13} />
                Live data
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Primary stats ---------- */}
        <div className="an-stats-grid">
          {primaryStats.map((s) => (
            <StatTile key={s.label} stat={s} />
          ))}
        </div>

        {/* ---------- Secondary stats ---------- */}
        <div className="an-stats-grid">
          {secondaryStats.map((s) => (
            <StatTile key={s.label} stat={s} />
          ))}
        </div>

        {/* ---------- Charts row ---------- */}
        <div className="an-charts-grid">
          <div className="an-card">
            <div className="an-card-head">
              <div className="an-card-head-left">
                <span className="an-card-icon" style={{ background: '#ccfbf1', color: '#0d9488' }}>
                  <BarChart3 size={15} />
                </span>
                <div>
                  <p className="an-card-title">Referrals over time</p>
                  <p className="an-card-desc">Daily volume trend</p>
                </div>
              </div>
              <span className="an-chip">Line</span>
            </div>
            <div className="an-card-body">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={analytics.overTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#e2e8f0" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#e2e8f0" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12,
                      boxShadow: '0 8px 24px -8px rgba(15,23,42,0.15)',
                    }}
                  />
                  <Line
                    type="monotone" dataKey="count" stroke="#14b8a6" strokeWidth={2.5}
                    dot={{ r: 3, fill: '#14b8a6', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#0d9488', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="an-card">
            <div className="an-card-head">
              <div className="an-card-head-left">
                <span className="an-card-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
                  <PieIcon size={15} />
                </span>
                <div>
                  <p className="an-card-title">Status distribution</p>
                  <p className="an-card-desc">Referrals by current status</p>
                </div>
              </div>
              <span className="an-chip">Donut</span>
            </div>
            <div className="an-card-body">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusData} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={90} innerRadius={48} paddingAngle={2}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12,
                      boxShadow: '0 8px 24px -8px rgba(15,23,42,0.15)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ---------- Facility bar chart ---------- */}
        {analytics.byFacility.length > 0 && (
          <div className="an-card">
            <div className="an-card-head">
              <div className="an-card-head-left">
                <span className="an-card-icon" style={{ background: '#f1f5f9', color: '#0f172a' }}>
                  <Building2 size={15} />
                </span>
                <div>
                  <p className="an-card-title">Activity by receiving facility</p>
                  <p className="an-card-desc">Referral volume per destination</p>
                </div>
              </div>
              <span className="an-chip">Bar</span>
            </div>
            <div className="an-card-body">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.byFacility}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
                  <XAxis dataKey="facility" tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#e2e8f0" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} stroke="#e2e8f0" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 12,
                      boxShadow: '0 8px 24px -8px rgba(15,23,42,0.15)',
                    }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {analytics.byFacility.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? '#0d9488' : i === 1 ? '#14b8a6' : i === 2 ? '#5eead4' : '#99f6e4'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

/* ---------- Stat tile ---------- */
function StatTile({ stat }: { stat: MiniStat }) {
  return (
    <div className="an-stat-tile">
      <div className="an-stat-top">
        <span className="an-stat-icon" style={{ background: `${stat.accent}14`, color: stat.accent }}>
          {stat.icon}
        </span>
        <span className="an-stat-label">{stat.label}</span>
      </div>
      <div className="an-stat-value">{stat.value}</div>
      {stat.hint && <div className="an-stat-hint">{stat.hint}</div>}
      <div className="an-stat-bar" style={{ background: `linear-gradient(90deg, ${stat.accent}, transparent)` }} />
    </div>
  );
}

const sharedStyles = `
  .an-wrap { max-width: 76rem; margin: 0 auto; }

  /* ---------- Hero ---------- */
  .an-hero {
    position: relative;
    overflow: hidden;
    border-radius: 1.25rem;
    padding: 1.5rem 1.75rem;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0d9488 140%);
    color: #ffffff;
    box-shadow: 0 20px 40px -22px rgba(15, 23, 42, 0.4);
    margin-bottom: 1.25rem;
  }
  .an-hero::before {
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
  .an-hero-glow {
    position: absolute;
    top: -4rem; right: -3rem;
    width: 14rem; height: 14rem;
    border-radius: 9999px;
    background: radial-gradient(circle, rgba(45,212,191,0.32) 0%, transparent 70%);
    filter: blur(40px);
    pointer-events: none;
  }
  .an-hero-inner { position: relative; z-index: 1; }
  .an-hero-top {
    display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem;
  }
  .an-hero-title {
    font-size: 1.5rem; font-weight: 700; letter-spacing: -0.025em;
    line-height: 1.15; display: flex; align-items: center; gap: 0.625rem;
  }
  .an-hero-sub {
    margin-top: 0.375rem; font-size: 0.8125rem; color: #cbd5e1; line-height: 1.5;
  }
  .an-hero-pill {
    display: inline-flex; align-items: center; gap: 0.3rem;
    padding: 0.3125rem 0.625rem; border-radius: 9999px;
    background: rgba(45,212,191,0.16); border: 1px solid rgba(45,212,191,0.35);
    font-size: 0.6875rem; font-weight: 600; color: #5eead4;
    white-space: nowrap; flex-shrink: 0;
  }

  /* ---------- Stat grid ---------- */
  .an-stats-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }
  @media (min-width: 640px) {
    .an-stats-grid { grid-template-columns: repeat(4, 1fr); }
  }
  .an-stat-tile {
    position: relative;
    overflow: hidden;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 0.875rem;
    padding: 0.875rem 0.875rem 0.75rem;
    box-shadow: 0 1px 2px rgba(15,23,42,0.04);
    transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
  }
  .an-stat-tile:hover {
    border-color: #cbd5e1;
    box-shadow: 0 8px 20px -10px rgba(15,23,42,0.15);
    transform: translateY(-1px);
  }
  .an-stat-top {
    display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.625rem;
  }
  .an-stat-icon {
    width: 1.875rem; height: 1.875rem; border-radius: 0.5rem;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .an-stat-label {
    font-size: 0.6875rem; font-weight: 600; color: #64748b;
    letter-spacing: 0.01em; line-height: 1.2;
  }
  .an-stat-value {
    font-size: 1.5rem; font-weight: 700; color: #0f172a;
    letter-spacing: -0.03em; line-height: 1.1;
  }
  .an-stat-hint {
    font-size: 0.6875rem; color: #94a3b8; margin-top: 0.25rem;
  }
  .an-stat-bar {
    position: absolute; bottom: 0; left: 0; right: 0;
    height: 2.5px; opacity: 0.5;
  }

  /* ---------- Chart cards ---------- */
  .an-charts-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    margin-bottom: 1rem;
  }
  @media (min-width: 1024px) {
    .an-charts-grid { grid-template-columns: 1fr 1fr; }
  }
  .an-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 1.125rem;
    box-shadow: 0 1px 2px rgba(15,23,42,0.04);
    overflow: hidden;
    margin-bottom: 1rem;
  }
  .an-charts-grid .an-card { margin-bottom: 0; }
  .an-card-head {
    display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #f1f5f9;
    background: linear-gradient(180deg, #fcfdfe 0%, #ffffff 100%);
  }
  .an-card-head-left {
    display: flex; align-items: center; gap: 0.75rem; min-width: 0;
  }
  .an-card-icon {
    width: 2rem; height: 2rem; border-radius: 0.5rem;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .an-card-title {
    font-size: 0.875rem; font-weight: 600; color: #0f172a; letter-spacing: -0.01em;
  }
  .an-card-desc {
    font-size: 0.6875rem; color: #94a3b8; margin-top: 0.0625rem;
  }
  .an-chip {
    font-size: 0.625rem; font-weight: 700; letter-spacing: 0.08em;
    text-transform: uppercase; color: #64748b;
    background: #f1f5f9; border: 1px solid #e2e8f0;
    padding: 0.1875rem 0.5rem; border-radius: 9999px;
    flex-shrink: 0;
  }
  .an-card-body { padding: 1.125rem 1.25rem 1.25rem; }
`;