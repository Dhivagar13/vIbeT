import { supabase } from '../supabase';

// ---- Items API ----
export const itemsApi = {
  list: async () => {
    const { data, error } = await supabase
      .from('items')
      .select('*, profiles:user_id(full_name, username)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  get: async (id: string) => {
    const { data, error } = await supabase
      .from('items')
      .select('*, profiles:user_id(full_name, username)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  create: async (item: {
    title: string;
    description?: string;
    type?: string;
    category?: string;
    subject_id?: string;
    department_id?: string;
  }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('items')
      .insert({ ...item, user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  update: async (id: string, updates: Record<string, unknown>) => {
    const { data, error } = await supabase
      .from('items')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  remove: async (id: string) => {
    const { error } = await supabase.from('items').delete().eq('id', id);
    if (error) throw error;
  },
};