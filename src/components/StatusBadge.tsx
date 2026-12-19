import { Badge } from './ui/Badge';
import { STATUS_LABELS } from '../lib/utils';

const STATUS_VARIANT: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
  created: 'neutral',
  sent: 'info',
  acknowledged: 'info',
  appointment_scheduled: 'info',
  patient_attended: 'warning',
  consultation_completed: 'warning',
  feedback_sent: 'success',
  closed: 'success',
  rejected: 'danger',
  cancelled: 'neutral',
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={STATUS_VARIANT[status] ?? 'default'}>{STATUS_LABELS[status] ?? status}</Badge>;
}