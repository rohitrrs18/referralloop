import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(100),
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['clinic', 'hospital']),
  facilityName: z.string().min(2, 'Facility name required').max(150),
  facilityAddress: z.string().min(3, 'Address required'),
  facilityCity: z.string().min(2, 'City required'),
  facilityPhone: z.string().min(5, 'Phone required'),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password required'),
});

export const referralSchema = z.object({
  patient_name: z.string().min(2, 'Patient name required').max(150),
  patient_age: z.coerce.number().int().min(0).max(130),
  patient_contact: z.string().optional().or(z.literal('')),
  receiving_facility_id: z.string().min(1, 'Receiving facility required'),
  reason: z.string().min(5, 'Referral reason required').max(500),
  department: z.string().min(2, 'Department required'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
  referral_date: z.string().min(1, 'Referral date required'),
  notes: z.string().max(1000).optional().or(z.literal('')),
  consent_confirmed: z.literal(true, {
    errorMap: () => ({ message: 'Patient consent must be confirmed' }),
  }),
});

export const feedbackSchema = z.object({
  consultation_completed: z.boolean(),
  consultation_date: z.string().min(1, 'Consultation date required'),
  outcome_category: z.string().min(2, 'Outcome category required'),
  follow_up_required: z.boolean(),
  notes: z.string().max(1000).optional().or(z.literal('')),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ReferralInput = z.infer<typeof referralSchema>;
export type FeedbackInput = z.infer<typeof feedbackSchema>;