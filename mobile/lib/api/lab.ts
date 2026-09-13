import { supabase } from '../supabase';

export interface LabAttendanceRecord {
  id: string;
  lab_session_id: string;
  student_id: string;
  is_present: boolean | null;
  submission_url: string | null;
  graded_by: string | null;
  grade: string | null;
  submitted_at: string | null;
  created_at: string;
  profiles?: { full_name: string | null; username: string | null; avatar_url: string | null } | null;
}

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

export const labApi = {
  listLabSessions: async (params?: { subject_id?: string; lab_coordinator_id?: string }) => {
    let query = supabase.from('lab_sessions').select('*, subjects:subject_id(id, name, code), profiles:lab_coordinator_id(id, full_name)');
    if (params?.subject_id) query = query.eq('subject_id', params.subject_id);
    if (params?.lab_coordinator_id) query = query.eq('lab_coordinator_id', params.lab_coordinator_id);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  getLabSession: async (id: string) => {
    const { data, error } = await supabase.from('lab_sessions').select('*, subjects:subject_id(id, name, code), profiles:lab_coordinator_id(id, full_name)').eq('id', id).single();
    if (error) throw error;
    return data;
  },
  getLabAttendance: async (labSessionId: string): Promise<LabAttendanceRecord[]> => {
    try {
      const { data, error } = await supabase.from('lab_attendance').select('*, profiles:student_id(full_name, username, avatar_url)').eq('lab_session_id', labSessionId).order('created_at', { ascending: true });
      if (error) throw error;
      return (data as LabAttendanceRecord[]) ?? [];
    } catch (e) {
      if (isMissingTable(e)) return [];
      throw e;
    }
  },
  getMyLabAttendance: async (labSessionId: string): Promise<LabAttendanceRecord | null> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data, error } = await supabase.from('lab_attendance').select('*, profiles:student_id(full_name, username, avatar_url)').eq('lab_session_id', labSessionId).eq('student_id', user.id).maybeSingle();
      if (error) throw error;
      return data as LabAttendanceRecord | null;
    } catch (e) {
      if (isMissingTable(e)) return null;
      throw e;
    }
  },
};
