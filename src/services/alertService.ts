import { supabase } from '../lib/supabase';
import type { ReferralAlert, Referral } from '../types';
import { hoursSince } from '../lib/utils';

export interface AlertWithReferral extends ReferralAlert {
  referral?: Referral;
}

export const alertService = {
  async listAll(): Promise<ReferralAlert[]> {
    const { data, error } = await supabase
      .from('referral_alerts')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async listUnreviewed(): Promise<ReferralAlert[]> {
    const { data, error } = await supabase
      .from('referral_alerts')
      .select('*')
      .eq('reviewed', false)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async markReviewed(id: string, userId: string) {
    const { error } = await supabase
      .from('referral_alerts')
      .update({ reviewed: true, reviewed_by: userId, reviewed_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  /**
   * Rule-based abandonment detection.
   * Examines existing referrals and ensures alert rows exist for rule violations.
   * This is administrative workflow monitoring only — never a clinical judgment.
   */
  async refreshAlerts(referrals: Referral[]): Promise<void> {
    const existing = await this.listAll();
    const existingKeys = new Set(existing.map((a) => `${a.referral_id}::${a.alert_type}`));
    const newAlerts: Array<Omit<ReferralAlert, 'id' | 'created_at' | 'reviewed' | 'reviewed_by' | 'reviewed_at'>> = [];

    for (const r of referrals) {
      if (['closed', 'cancelled', 'rejected'].includes(r.status)) continue;
      const pendingHours = hoursSince(r.updated_at);

      // Rule 1: sent, unacknowledged beyond deadline
      if (
        (r.status === 'created' || r.status === 'sent') &&
        pendingHours > r.acknowledgement_deadline_hours
      ) {
        const key = `${r.id}::unacknowledged`;
        if (!existingKeys.has(key)) {
          newAlerts.push({
            referral_id: r.id,
            alert_type: 'unacknowledged',
            reason: `Not acknowledged within ${r.acknowledgement_deadline_hours}h`,
            recommended_action: 'Contact the receiving facility to confirm receipt.',
          });
          existingKeys.add(key);
        }
      }

      // Rule 2: acknowledged but no appointment after 72h
      if (r.status === 'acknowledged' && pendingHours > 72) {
        const key = `${r.id}::no_appointment`;
        if (!existingKeys.has(key)) {
          newAlerts.push({
            referral_id: r.id,
            alert_type: 'no_appointment',
            reason: 'Acknowledged but no appointment scheduled',
            recommended_action: 'Confirm appointment scheduling with receiving facility.',
          });
          existingKeys.add(key);
        }
      }

      // Rule 3: scheduled but no attendance confirmation after 48h from appointment date
      if (r.status === 'appointment_scheduled' && r.appointment_date) {
        const appt = new Date(r.appointment_date);
        const since = (Date.now() - appt.getTime()) / 3600000;
        if (since > 48) {
          const key = `${r.id}::unconfirmed_attendance`;
          if (!existingKeys.has(key)) {
            newAlerts.push({
              referral_id: r.id,
              alert_type: 'unconfirmed_attendance',
              reason: 'Appointment date passed, attendance not confirmed',
              recommended_action: 'Verify whether the patient attended.',
            });
            existingKeys.add(key);
          }
        }
      }

      // Rule 4: consultation completed, feedback missing after 48h
      if (r.status === 'consultation_completed' && pendingHours > 48) {
        const key = `${r.id}::feedback_missing`;
        if (!existingKeys.has(key)) {
          newAlerts.push({
            referral_id: r.id,
            alert_type: 'feedback_missing',
            reason: 'Consultation completed but feedback not submitted',
            recommended_action: 'Request feedback submission from receiving facility.',
          });
          existingKeys.add(key);
        }
      }

      // Rule 5: unresolved beyond 14 days
      if (pendingHours > 14 * 24 && !['closed'].includes(r.status)) {
        const key = `${r.id}::unresolved`;
        if (!existingKeys.has(key)) {
          newAlerts.push({
            referral_id: r.id,
            alert_type: 'unresolved',
            reason: 'Referral unresolved for over 14 days',
            recommended_action: 'Escalate for administrative review.',
          });
          existingKeys.add(key);
        }
      }
    }

    if (newAlerts.length > 0) {
      await supabase.from('referral_alerts').insert(newAlerts);
    }
  },
};