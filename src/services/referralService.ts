import { supabase } from '../lib/supabase';
import type { Referral, StatusHistoryEntry, ReferralStatus } from '../types';
import { generateReferralCode, generateQRToken } from '../lib/utils';

export interface CreateReferralPayload {
  patient_name: string;
  patient_age: number;
  patient_contact?: string | null;
  referring_facility_id: string;
  receiving_facility_id: string;
  reason: string;
  department: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  referral_date: string;
  notes?: string | null;
  consent_confirmed: boolean;
  created_by: string;
  created_by_name: string;
}

export const referralService = {
  async create(payload: CreateReferralPayload): Promise<Referral> {
    const { data, error } = await supabase
      .from('referrals')
      .insert({
        referral_code: generateReferralCode(),
        qr_token: generateQRToken(),
        patient_name: payload.patient_name,
        patient_age: payload.patient_age,
        patient_contact: payload.patient_contact || null,
        referring_facility_id: payload.referring_facility_id,
        receiving_facility_id: payload.receiving_facility_id,
        reason: payload.reason,
        department: payload.department,
        priority: payload.priority,
        referral_date: payload.referral_date,
        notes: payload.notes || null,
        consent_confirmed: payload.consent_confirmed,
        status: 'sent',
        created_by: payload.created_by,
      })
      .select()
      .single();
    if (error) throw error;

    await supabase.from('referral_status_history').insert([
      {
        referral_id: data.id,
        status: 'created',
        changed_by: payload.created_by,
        changed_by_name: payload.created_by_name,
        note: 'Referral created',
      },
      {
        referral_id: data.id,
        status: 'sent',
        changed_by: payload.created_by,
        changed_by_name: payload.created_by_name,
        note: 'Referral sent to receiving facility',
      },
    ]);

    return data;
  },

  async listForClinic(facilityId: string): Promise<Referral[]> {
    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('referring_facility_id', facilityId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async listForHospital(facilityId: string): Promise<Referral[]> {
    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('receiving_facility_id', facilityId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async listAll(): Promise<Referral[]> {
    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async getById(id: string): Promise<Referral | null> {
    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return null;
    return data;
  },

  async getByCode(code: string): Promise<Referral | null> {
    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('referral_code', code)
      .single();
    if (error) return null;
    return data;
  },

  async getByQRToken(token: string): Promise<Referral | null> {
    const { data, error } = await supabase
      .from('referrals')
      .select('*')
      .eq('qr_token', token)
      .single();
    if (error) return null;
    return data;
  },

  async updateStatus(
    id: string,
    status: ReferralStatus,
    userId: string,
    userName: string,
    note?: string,
    extra?: Partial<Referral>
  ): Promise<void> {
    const patch: Record<string, any> = { status, ...extra };
    if (status === 'closed') patch.closed_at = new Date().toISOString();

    const { error } = await supabase.from('referrals').update(patch).eq('id', id);
    if (error) throw error;

    await supabase.from('referral_status_history').insert({
      referral_id: id,
      status,
      changed_by: userId,
      changed_by_name: userName,
      note: note || null,
    });
  },

  async getHistory(referralId: string): Promise<StatusHistoryEntry[]> {
    const { data, error } = await supabase
      .from('referral_status_history')
      .select('*')
      .eq('referral_id', referralId)
      .order('timestamp', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },
};