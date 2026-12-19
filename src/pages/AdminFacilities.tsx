import { useEffect, useState } from 'react';
import { Building2, Ban, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { facilityService } from '../services/facilityService';
import type { Facility } from '../types';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { formatDate } from '../lib/utils';

export default function AdminFacilities() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      setFacilities(await facilityService.listAll());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id: string, status: Facility['status']) {
    await facilityService.update(id, { status });
    await load();
  }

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
          <h1 className="text-2xl font-bold text-navy-900">Facilities</h1>
          <p className="text-sm text-slate-500 mt-1">Review and manage registered healthcare facilities.</p>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-navy-900">
              {facilities.length} facility{facilities.length === 1 ? '' : 'ies'}
            </h2>
          </CardHeader>
          <CardBody className="p-0">
            {facilities.length === 0 ? (
              <EmptyState title="No facilities registered" />
            ) : (
              <div className="divide-y divide-slate-100">
                {facilities.map((f) => (
                  <div key={f.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-navy-50 text-navy-700 flex items-center justify-center flex-shrink-0">
                        <Building2 size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-navy-900 truncate">{f.name}</p>
                          <Badge variant={f.type === 'hospital' ? 'info' : 'neutral'}>
                            {f.type === 'hospital' ? 'Hospital' : 'Clinic'}
                          </Badge>
                          <Badge
                            variant={
                              f.status === 'approved' ? 'success' : f.status === 'pending' ? 'warning' : 'danger'
                            }
                          >
                            {f.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          {f.address}, {f.city} · {f.phone} · {f.email}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">Registered {formatDate(f.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {f.status !== 'approved' && (
                        <Button size="sm" variant="secondary" onClick={() => setStatus(f.id, 'approved')}>
                          <CheckCircle2 size={14} className="mr-1" />
                          Approve
                        </Button>
                      )}
                      {f.status !== 'suspended' && (
                        <Button size="sm" variant="outline" onClick={() => setStatus(f.id, 'suspended')}>
                          <Ban size={14} className="mr-1" />
                          Suspend
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </DashboardLayout>
  );
}