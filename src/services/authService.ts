import { supabase } from '../lib/supabase';
import type { Profile } from '../types';
import type { RegisterInput } from '../utils/validation';

export const authService = {
  async signUp(input: RegisterInput) {
    // 1. Create facility
    const { data: facility, error: facErr } = await supabase
      .from('facilities')
      .insert({
        name: input.facilityName,
        type: input.role,
        address: input.facilityAddress,
        city: input.facilityCity,
        phone: input.facilityPhone,
        email: input.email,
        status: 'approved',
      })
      .select()
      .single();
    if (facErr) throw facErr;

    // 2. Create auth user with metadata (trigger creates profile)
    const { data: authData, error: authErr } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName,
          role: input.role,
          facility_id: facility.id,
        },
      },
    });
    if (authErr) throw authErr;
    if (!authData.user) throw new Error('Sign up failed');

    return { facility, user: authData.user };
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data;
  },

  async getSession() {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },
};