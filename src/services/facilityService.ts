import { supabase } from '../lib/supabase';
import type { Facility } from '../types';

export const facilityService = {
  async listAll(): Promise<Facility[]> {
    const { data, error } = await supabase
      .from('facilities')
      .select('*')
      .order('name');
    if (error) throw error;
    return data ?? [];
  },

  async listHospitals(): Promise<Facility[]> {
    const { data, error } = await supabase
      .from('facilities')
      .select('*')
      .eq('type', 'hospital')
      .eq('status', 'approved')
      .order('name');
    if (error) throw error;
    return data ?? [];
  },

  async getById(id: string): Promise<Facility | null> {
    const { data, error } = await supabase
      .from('facilities')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return null;
    return data;
  },

  async update(id: string, patch: Partial<Facility>) {
    const { data, error } = await supabase
      .from('facilities')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};