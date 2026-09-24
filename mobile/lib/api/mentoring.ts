import { supabase } from '../supabase';

// ---- Mentoring API ----
export const mentoringApi = {
  listMyRequests: async (asStudent: boolean) => {
    const field = asStudent ? 'student_id' : 'mentor_id';
    const userId = (await supabase.auth.getUser()).data.user?.id;
    const { data, error } = await supabase.from('mentoring_requests')
      .select('*, student:student_id(id, full_name, avatar_url), mentor:mentor_id(id, full_name, avatar_url), subjects:subject_id(id, name, code)')
      .eq(field, userId).order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  requestMentoring: async (request: { mentor_id: string; subject_id?: string; topic: string; description?: string; preferred_date?: string; duration_mins?: number }) => {
    const { data, error } = await supabase.rpc('request_mentoring', { p_mentor_id: request.mentor_id, p_subject_id: request.subject_id || null, p_topic: request.topic, p_description: request.description || null, p_preferred_date: request.preferred_date || null, p_duration_mins: request.duration_mins || 30 });
    if (error) throw error;
    return data;
  },
  updateStatus: async (requestId: string, status: string) => {
    const { error } = await supabase.rpc('update_mentoring_status', { p_request_id: requestId, p_new_status: status });
    if (error) throw error;
  },
  listSessions: async (requestId: string) => {
    const { data, error } = await supabase.from('mentoring_sessions')
      .select('*').eq('request_id', requestId).order('scheduled_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  listMentors: async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, username, avatar_url, domain')
      .in('role', ['faculty', 'admin'])
      .order('full_name');
    if (error) throw error;
    return data;
  },
};