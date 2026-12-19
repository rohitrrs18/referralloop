import { supabase } from '../lib/supabase';
import type { Feedback } from '../types';

export const feedbackService = {
  async submit(
    referralId: string,
    payload: {
      consultation_completed: boolean;
      consultation_date: string;
      outcome_category: string;
      follow_up_required: boolean;
      notes?: string | null;
    },
    userId: string,
    userName: string
  ): Promise<Feedback> {
    const { data, error } = await supabase
      .from('referral_feedback')
      .insert({
        referral_id: referralId,
        consultation_completed: payload.consultation_completed,
        consultation_date: payload.consultation_date,
        outcome_category: payload.outcome_category,
        follow_up_required: payload.follow_up_required,
        notes: payload.notes || null,
        submitted_by: userId,
        submitted_by_name: userName,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getForReferral(referralId: string): Promise<Feedback | null> {
    const { data, error } = await supabase
      .from('referral_feedback')
      .select('*')
      .eq('referral_id', referralId)
      .maybeSingle();
    if (error) return null;
    return data;
  },

  async listAll(): Promise<Feedback[]> {
    const { data, error } = await supabase
      .from('referral_feedback')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
};