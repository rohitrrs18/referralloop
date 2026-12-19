import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { referralService } from '../services/referralService';
import { facilityService } from '../services/facilityService';
import type { Referral, Facility } from '../types';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate, timeAgo } from '../lib/utils';

export default function AdminReferrals() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [facilityMap, setFacilityMap] = useState<Record<string, Facility>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [refs, facs] = await Promise.all([
          referralService.listAll(),
          facilityService.listAll(),
        ]);
        setReferrals(refs);
        setFacilityMap(Object.fromEntries(facs.map((f) => [f.id, f])));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <Spinner size="lg" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">All Referrals</h1>
          <p className="text-sm text-slate-500 mt-1">Platform-wide referral activity.</p>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-navy-900">{referrals.length} total</h2>
          </CardHeader>
          <CardBody className="p-0">
            {referrals.length === 0 ? (
              <EmptyState title="No referrals yet" />
            ) : (
              <div className="divide-y divide-slate-100">
                {referrals.map((r) => (
                  <Link
                    key={r.id}
                    to={`/referrals/${r.id}`}
                    className="block px-6 py-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-navy-900 truncate">{r.patient_name}</p>
                          <span className="text-xs text-slate-400 font-mono">{r.referral_code}</span>
                          <PriorityBadge priority={r.priority} />
                        </div>
                        <p className="mt-1 text-xs text-slate-600 truncate">
                          {facilityMap[r.referring_facility_id]?.name ?? '—'} →{' '}
                          {facilityMap[r.receiving_facility_id]?.name ?? '—'}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(r.created_at)} · updated {timeAgo(r.updated_at)}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}