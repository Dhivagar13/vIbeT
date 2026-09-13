import { supabase } from '../supabase';
import type { TimetableSlot } from '../types';

function isMissingTableError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  const code = (e as { code?: string })?.code;
  return code === '42P01' || msg.includes('does not exist') || msg.includes('42P01');
}

export const timetableApi = {
  listSlots: async (dayOfWeek?: number): Promise<TimetableSlot[]> => {
    try {
      let query = supabase
        .from('timetable_slots')
        .select('*, subjects:subject_id(id, name, code), profiles:faculty_id(id, full_name, username, avatar_url)')
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true });
      if (dayOfWeek !== undefined) query = query.eq('day_of_week', dayOfWeek);
      const { data, error } = await query;
      if (error) throw error;
      return (data as TimetableSlot[]) ?? [];
    } catch (e) {
      if (isMissingTableError(e)) return [];
      throw e;
    }
  },
  listWeek: async (): Promise<TimetableSlot[]> => {
    try {
      const { data, error } = await supabase
        .from('timetable_slots')
        .select('*, subjects:subject_id(id, name, code), profiles:faculty_id(id, full_name, username, avatar_url)')
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true });
      if (error) throw error;
      return (data as TimetableSlot[]) ?? [];
    } catch (e) {
      if (isMissingTableError(e)) return [];
      throw e;
    }
  },
};
