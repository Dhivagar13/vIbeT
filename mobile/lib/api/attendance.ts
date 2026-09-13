import { supabase } from '../supabase';

// ---- Attendance API ----
export const attendanceApi = {
  listSessions: async (params?: { subject_id?: string; department_id?: string; date?: string }) => {
    let query = supabase.from('attendance_sessions')
      .select('*, subjects:subject_id(id, name, code), departments:department_id(id, name, code), profiles:faculty_id(id, full_name)');
    if (params?.subject_id) query = query.eq('subject_id', params.subject_id);
    if (params?.department_id) query = query.eq('department_id', params.department_id);
    if (params?.date) query = query.eq('session_date', params.date);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  createSession: async (session: { subject_id: string; department_id: string; session_date: string; start_time: string; end_time: string; location_id?: string; is_lab_session?: boolean; lab_number?: string }) => {
    const userId = (await supabase.auth.getUser()).data.user!.id;
    const { data, error } = await supabase.from('attendance_sessions')
      .insert({ ...session, faculty_id: userId }).select().single();
    if (error) throw error;
    return data;
  },
  submitAttendance: async (record: { session_id: string; latitude: number; longitude: number; selfie_url: string }) => {
    const { data, error } = await supabase.rpc('submit_attendance', { p_session_id: record.session_id, p_latitude: record.latitude, p_longitude: record.longitude, p_selfie_url: record.selfie_url, p_selfie_timestamp: new Date().toISOString() });
    if (error) throw error;
    return data;
  },
};