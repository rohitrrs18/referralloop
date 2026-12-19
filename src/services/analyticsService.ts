import type { Referral } from '../types';
import { STATUS_ORDER } from '../lib/utils';

export interface Analytics {
  total: number;
  completed: number;
  pending: number;
  rejected: number;
  cancelled: number;
  completionRate: number;
  avgClosureHours: number;
  ackRate: number;
  feedbackRate: number;
  unresolved: number;
  byStatus: Array<{ status: string; count: number }>;
  overTime: Array<{ date: string; count: number }>;
  byFacility: Array<{ facility: string; count: number }>;
}

export function computeAnalytics(
  referrals: Referral[],
  facilityNames: Record<string, string>
): Analytics {
  const total = referrals.length;
  const completed = referrals.filter((r) => r.status === 'closed').length;
  const rejected = referrals.filter((r) => r.status === 'rejected').length;
  const cancelled = referrals.filter((r) => r.status === 'cancelled').length;
  const pending = referrals.filter(
    (r) => !['closed', 'rejected', 'cancelled'].includes(r.status)
  ).length;
  const unresolved = pending;

  const closedWithTime = referrals.filter((r) => r.status === 'closed' && r.closed_at);
  const avgClosureHours =
    closedWithTime.length > 0
      ? closedWithTime.reduce(
          (sum, r) =>
            sum + (new Date(r.closed_at!).getTime() - new Date(r.created_at).getTime()) / 3600000,
          0
        ) / closedWithTime.length
      : 0;

  const acked = referrals.filter(
    (r) => r.status !== 'created' && r.status !== 'sent' && r.status !== 'rejected' && r.status !== 'cancelled'
  ).length;
  const ackRate = total > 0 ? acked / total : 0;

  const withFeedback = referrals.filter((r) =>
    ['feedback_sent', 'closed'].includes(r.status)
  ).length;
  const feedbackRate = total > 0 ? withFeedback / total : 0;

  const byStatusMap = new Map<string, number>();
  referrals.forEach((r) => byStatusMap.set(r.status, (byStatusMap.get(r.status) ?? 0) + 1));
  const byStatus = STATUS_ORDER.map((s) => ({ status: s, count: byStatusMap.get(s) ?? 0 }));

  const byDateMap = new Map<string, number>();
  referrals.forEach((r) => {
    const d = r.created_at.split('T')[0];
    byDateMap.set(d, (byDateMap.get(d) ?? 0) + 1);
  });
  const overTime = Array.from(byDateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  const byFacMap = new Map<string, number>();
  referrals.forEach((r) => {
    const name = facilityNames[r.receiving_facility_id] ?? 'Unknown';
    byFacMap.set(name, (byFacMap.get(name) ?? 0) + 1);
  });
  const byFacility = Array.from(byFacMap.entries())
    .map(([facility, count]) => ({ facility, count }))
    .sort((a, b) => b.count - a.count);

  return {
    total,
    completed,
    pending,
    rejected,
    cancelled,
    completionRate: total > 0 ? completed / total : 0,
    avgClosureHours,
    ackRate,
    feedbackRate,
    unresolved,
    byStatus,
    overTime,
    byFacility,
  };
}