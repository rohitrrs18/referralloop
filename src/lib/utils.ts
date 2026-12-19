export function cn(...inputs: (string | false | null | undefined)[]): string {
  return inputs.filter(Boolean).join(' ');
}

export function generateReferralCode(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const nums = '0123456789';
  let code = 'RL-';
  for (let i = 0; i < 3; i++) code += letters[Math.floor(Math.random() * letters.length)];
  code += '-';
  for (let i = 0; i < 5; i++) code += nums[Math.floor(Math.random() * nums.length)];
  return code;
}

export function generateQRToken(): string {
  const rand = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(rand).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit'
  });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function hoursSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 3600000;
}

export const STATUS_LABELS: Record<string, string> = {
  created: 'Created',
  sent: 'Sent',
  acknowledged: 'Acknowledged',
  appointment_scheduled: 'Appointment Scheduled',
  patient_attended: 'Patient Attended',
  consultation_completed: 'Consultation Completed',
  feedback_sent: 'Feedback Sent',
  closed: 'Closed',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export const STATUS_ORDER: string[] = [
  'created', 'sent', 'acknowledged', 'appointment_scheduled',
  'patient_attended', 'consultation_completed', 'feedback_sent', 'closed',
];