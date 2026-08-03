import { supabase } from './supabase';
import type { Profile } from './types';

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

// ---- Profiles API ----
export const profilesApi = {
  get: async (id: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Profile;
  },

  update: async (id: string, updates: Record<string, unknown>) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },

  uploadAvatar: async (userId: string, file: Blob) => {
    const path = `${userId}/avatar.jpg`;
    const { error } = await supabase.storage
      .from('uploads')
      .upload(path, file, { contentType: 'image/jpeg', upsert: true });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage
      .from('uploads')
      .getPublicUrl(path);
    return publicUrl;
  },

  list: async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Profile[];
  },
};

// ---- Admin API ----
export const adminApi = {
  listUsers: async () => {
    const { data, error } = await supabase.rpc('admin_list_users');
    if (error) throw error;
    return data;
  },

  updateRole: async (userId: string, newRole: string) => {
    const { error } = await supabase.rpc('admin_update_role', {
      target_user: userId,
      new_role: newRole,
    });
    if (error) throw error;
  },
};

// ---- Upload API ----
export const uploadApi = {
  uploadFile: async (bucket: string, path: string, file: Blob) => {
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: true });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    return publicUrl;
  },

  uploadAvatar: async (userId: string, file: Blob) => {
    const path = `${userId}/avatar.jpg`;
    const { error } = await supabase.storage
      .from('uploads')
      .upload(path, file, { contentType: 'image/jpeg', upsert: true });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage
      .from('uploads')
      .getPublicUrl(path);
    return publicUrl;
  },
};
