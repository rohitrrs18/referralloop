export type Role = 'clinic' | 'hospital' | 'admin';

export type ReferralStatus =
  | 'created' | 'sent' | 'acknowledged' | 'appointment_scheduled'
  | 'patient_attended' | 'consultation_completed' | 'feedback_sent'
  | 'closed' | 'rejected' | 'cancelled';

export type Priority = 'low' | 'normal' | 'high' | 'urgent';

export interface Facility {
  id: string;
  name: string;
  type: 'clinic' | 'hospital';
  address: string;
  city: string;
  phone: string;
  email: string;
  status: 'pending' | 'approved' | 'suspended';
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  facility_id: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Referral {
  id: string;
  referral_code: string;
  qr_token: string;
  patient_name: string;
  patient_age: number;
  patient_contact: string | null;
  referring_facility_id: string;
  receiving_facility_id: string;
  reason: string;
  department: string;
  priority: Priority;
  referral_date: string;
  notes: string | null;
  consent_confirmed: boolean;
  status: ReferralStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
  acknowledgement_deadline_hours: number;
  appointment_date: string | null;
  consultation_date: string | null;
  closed_at: string | null;
}

export interface StatusHistoryEntry {
  id: string;
  referral_id: string;
  status: ReferralStatus;
  changed_by: string;
  changed_by_name: string;
  note: string | null;
  timestamp: string;
}

export interface Feedback {
  id: string;
  referral_id: string;
  consultation_completed: boolean;
  consultation_date: string;
  outcome_category: string;
  follow_up_required: boolean;
  notes: string | null;
  submitted_by: string;
  submitted_by_name: string;
  created_at: string;
}

export interface ReferralAlert {
  id: string;
  referral_id: string;
  alert_type: string;
  reason: string;
  recommended_action: string;
  reviewed: boolean;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
}