import { supabase } from '../supabase';
import type { Notification } from '../types';

export const notificationsApi = {
  listNotifications: async (limit = 50): Promise<Notification[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      if (error.message?.includes('does not exist') || error.code === '42P01') {
        return [];
      }
      throw error;
    }

    return (data as Notification[]) ?? [];
  },

  getNotification: async (id: string): Promise<Notification | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();
    if (error) {
      if (error.message?.includes('does not exist') || error.code === '42P01') return null;
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data as Notification;
  },

  unreadCount: async (): Promise<number> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;

    const { count, error } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) return 0;
    return count ?? 0;
  },

  markRead: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);

    if (error) {
      if (error.message?.includes('does not exist') || error.code === '42P01') {
        return;
      }
      throw error;
    }
  },
};
