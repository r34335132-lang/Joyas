import { supabase } from '@/src/lib/supabase';
import type { Profile, UserRole } from '@/src/types/database';

export async function getProfiles() {
  const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function createStaffUser(input: {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: UserRole;
}) {
  const { data, error } = await supabase.functions.invoke('create-staff-user', { body: input });
  if (error) throw error;
  return data;
}

export async function updateProfile(id: string, values: Partial<Pick<Profile, 'full_name' | 'phone' | 'role' | 'is_active'>>) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}
