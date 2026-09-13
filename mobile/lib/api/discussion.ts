import { supabase } from '../supabase';

// ---- Discussion API ----
export const discussionApi = {
  listThreads: async (params?: { subject_id?: string; department_id?: string; category?: string }) => {
    let query = supabase.from('discussion_threads')
      .select('*, profiles:user_id(id, full_name, avatar_url, role), subjects:subject_id(id, name, code), departments:department_id(id, name, code)')
      .order('is_pinned', { ascending: false }).order('created_at', { ascending: false });
    if (params?.subject_id) query = query.eq('subject_id', params.subject_id);
    if (params?.department_id) query = query.eq('department_id', params.department_id);
    if (params?.category) query = query.eq('category', params.category);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  getThread: async (id: string) => {
    const { data, error } = await supabase.from('discussion_threads')
      .select('*, profiles:user_id(id, full_name, avatar_url, role), subjects:subject_id(id, name, code)')
      .eq('id', id).single();
    if (error) throw error;
    return data;
  },
  createThread: async (thread: { title: string; body: string; subject_id?: string; department_id?: string; category?: string; is_staff_only?: boolean }) => {
    const { data, error } = await supabase.rpc('create_discussion_thread', { p_title: thread.title, p_body: thread.body, p_subject_id: thread.subject_id || null, p_department_id: thread.department_id || null, p_category: thread.category || 'general', p_is_staff_only: thread.is_staff_only || false });
    if (error) throw error;
    return data;
  },
  listReplies: async (threadId: string) => {
    const { data, error } = await supabase.from('discussion_replies')
      .select('*, profiles:user_id(id, full_name, avatar_url, role)')
      .eq('thread_id', threadId).order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },
  reply: async (threadId: string, body: string, parentReplyId?: string) => {
    const { data, error } = await supabase.rpc('reply_to_thread', { p_thread_id: threadId, p_body: body, p_parent_reply_id: parentReplyId || null });
    if (error) throw error;
    return data;
  },
  markStaffAnswer: async (replyId: string, isStaffAnswer = true) => {
    const { error } = await supabase.rpc('mark_staff_answer', { p_reply_id: replyId, p_is_staff_answer: isStaffAnswer });
    if (error) throw error;
  },
  pinThread: async (threadId: string, isPinned = true) => {
    const { error } = await supabase.rpc('pin_thread', { p_thread_id: threadId, p_is_pinned: isPinned });
    if (error) throw error;
  },
  lockThread: async (threadId: string, isLocked = true) => {
    const { error } = await supabase.rpc('lock_thread', { p_thread_id: threadId, p_is_locked: isLocked });
    if (error) throw error;
  },
};