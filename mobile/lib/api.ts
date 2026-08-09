import { supabase, SUPABASE_URL } from './supabase';
import type {
  Profile,
  Department,
  Subject,
  Note,
  QuestionPaper,
  Announcement,
  Doubt,
  Answer,
  Quiz,
  QuizQuestion,
  QuizAttempt,
  QuizAttemptWithUser,
  AdminStats,
} from './types';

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

// ---- Admin Extended API ----
export const adminExtendedApi = {
  getStats: async (): Promise<AdminStats> => {
    const { data, error } = await supabase.rpc('admin_get_stats');
    if (error) throw error;
    return data as AdminStats;
  },

  createStaff: async (params: {
    email: string;
    password: string;
    full_name: string;
    username?: string;
    department_id?: string;
  }): Promise<string> => {
    const { data, error } = await supabase.rpc('admin_create_staff_v2', {
      p_email: params.email,
      p_password: params.password,
      p_full_name: params.full_name,
      p_username: params.username || null,
    });
    if (error) throw error;
    return data as string;
  },

  deleteUser: async (userId: string): Promise<void> => {
    const { error } = await supabase.rpc('admin_delete_user', {
      p_user_id: userId,
    });
    if (error) throw error;
  },

  resetPassword: async (userId: string, newPassword: string): Promise<void> => {
    const { error } = await supabase.rpc('admin_reset_password', {
      p_user_id: userId,
      p_new_password: newPassword,
    });
    if (error) throw error;
  },

  // Departments
  listDepartments: async (): Promise<Department[]> => {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .order('name');
    if (error) throw error;
    return data as Department[];
  },

  createDepartment: async (name: string, code?: string): Promise<Department> => {
    const { data, error } = await supabase
      .from('departments')
      .insert({ name, code: code || null })
      .select()
      .single();
    if (error) throw error;
    return data as Department;
  },

  deleteDepartment: async (id: string): Promise<void> => {
    const { error } = await supabase.from('departments').delete().eq('id', id);
    if (error) throw error;
  },

  // Subjects
  listSubjects: async (): Promise<Subject[]> => {
    const { data, error } = await supabase
      .from('subjects')
      .select('*, departments!inner(name, code)')
      .order('name');
    if (error) throw error;
    return data as Subject[];
  },

  createSubject: async (name: string, code: string, departmentId: string): Promise<Subject> => {
    const { data, error } = await supabase
      .from('subjects')
      .insert({ name, code, department_id: departmentId })
      .select()
      .single();
    if (error) throw error;
    return data as Subject;
  },

  deleteSubject: async (id: string): Promise<void> => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (error) throw error;
  },

  // Content moderation - fetch all content with author
  listAllNotes: async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*, profiles:user_id(full_name, username)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  listAllPapers: async () => {
    const { data, error } = await supabase
      .from('question_papers')
      .select('*, profiles:user_id(full_name, username)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  listAllAnnouncements: async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*, profiles:user_id(full_name, username)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  listAllQuizzes: async () => {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*, profiles:user_id(full_name, username)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  deleteNote: async (id: string) => {
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (error) throw error;
  },

  deletePaper: async (id: string) => {
    const { error } = await supabase.from('question_papers').delete().eq('id', id);
    if (error) throw error;
  },

  deleteAnnouncement: async (id: string) => {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (error) throw error;
  },

  deleteQuiz: async (id: string) => {
    const { error } = await supabase.from('quizzes').delete().eq('id', id);
    if (error) throw error;
  },
};

// ---- Staff API ----
export const staffApi = {
  // Announcements
  createAnnouncement: async (data: {
    title: string;
    body?: string;
    category?: string;
    priority?: string;
    department_id?: string;
  }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data: result, error } = await supabase
      .from('announcements')
      .insert({ ...data, user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  listMyAnnouncements: async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  updateAnnouncement: async (id: string, updates: Record<string, unknown>) => {
    const { data, error } = await supabase
      .from('announcements')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteAnnouncement: async (id: string) => {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (error) throw error;
  },

  // Notes
  createNote: async (data: {
    title: string;
    description?: string;
    category?: string;
    subject_id?: string;
    semester?: number;
    file_url?: string;
  }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data: result, error } = await supabase
      .from('notes')
      .insert({ ...data, user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  listMyNotes: async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  deleteNote: async (id: string) => {
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (error) throw error;
  },

  // Question Papers
  createPaper: async (data: {
    year: number;
    exam_type?: string;
    university?: string;
    subject_id?: string;
    file_url?: string;
  }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data: result, error } = await supabase
      .from('question_papers')
      .insert({ ...data, user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  listMyPapers: async () => {
    const { data, error } = await supabase
      .from('question_papers')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  deletePaper: async (id: string) => {
    const { error } = await supabase.from('question_papers').delete().eq('id', id);
    if (error) throw error;
  },

  // Quizzes
  createQuiz: async (data: {
    title: string;
    description?: string;
    duration_mins?: number;
    questions: QuizQuestion[];
    subject_id?: string;
  }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data: result, error } = await supabase
      .from('quizzes')
      .insert({ ...data, user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  listMyQuizzes: async () => {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  updateQuiz: async (id: string, updates: Record<string, unknown>) => {
    const { data, error } = await supabase
      .from('quizzes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  deleteQuiz: async (id: string) => {
    const { error } = await supabase.from('quizzes').delete().eq('id', id);
    if (error) throw error;
  },

  // Quiz Attempts (via RPC)
  listAttempts: async (quizId?: string): Promise<QuizAttemptWithUser[]> => {
    const { data, error } = await supabase.rpc('faculty_list_attempts', {
      p_quiz_id: quizId || null,
    });
    if (error) throw error;
    return data as QuizAttemptWithUser[];
  },

  // Doubts
  listDoubts: async () => {
    const { data, error } = await supabase
      .from('doubts')
      .select('*, profiles:user_id(full_name, username)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  answerDoubt: async (doubtId: string, body: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('answers')
      .insert({ doubt_id: doubtId, body, user_id: user.id })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  resolveDoubt: async (doubtId: string) => {
    const { error } = await supabase
      .from('doubts')
      .update({ resolved: true })
      .eq('id', doubtId);
    if (error) throw error;
  },

  markBestAnswer: async (answerId: string) => {
    const { error } = await supabase
      .from('answers')
      .update({ is_best: true })
      .eq('id', answerId);
    if (error) throw error;
  },

  listAnswers: async (doubtId: string) => {
    const { data, error } = await supabase
      .from('answers')
      .select('*, profiles:user_id(full_name, username)')
      .eq('doubt_id', doubtId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },
};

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

// ---- Grades API ----
export const gradesApi = {
  listIATSchedules: async (params?: { department_id?: string; semester?: number; subject_id?: string }) => {
    let query = supabase.from('iat_schedules')
      .select('*, subjects:subject_id(id, name, code), departments:department_id(id, name, code), profiles:invigilator_id(id, full_name)')
      .order('exam_date', { ascending: true });
    if (params?.department_id) query = query.eq('department_id', params.department_id);
    if (params?.semester) query = query.eq('semester', params.semester);
    if (params?.subject_id) query = query.eq('subject_id', params.subject_id);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  createIATSchedule: async (schedule: { department_id: string; semester: number; iat_number: number; subject_id: string; exam_date: string; start_time: string; end_time: string; room_number?: string; invigilator_id?: string }) => {
    const { data, error } = await supabase.rpc('create_iat_schedule', { p_department_id: schedule.department_id, p_semester: schedule.semester, p_iat_number: schedule.iat_number, p_subject_id: schedule.subject_id, p_exam_date: schedule.exam_date, p_start_time: schedule.start_time, p_end_time: schedule.end_time, p_room_number: schedule.room_number || null, p_invigilator_id: schedule.invigilator_id || null });
    if (error) throw error;
    return data;
  },
  listIATMarks: async (params: { subject_id: string; iat_number: number }) => {
    const { data, error } = await supabase.from('iat_marks')
      .select('*, profiles:student_id(id, full_name, roll_number), subjects:subject_id(id, name, code)')
      .eq('subject_id', params.subject_id).eq('iat_number', params.iat_number);
    if (error) throw error;
    return data;
  },
  postIATMark: async (mark: { student_id: string; subject_id: string; iat_number: number; marks_obtained: number; max_marks?: number }) => {
    const { data, error } = await supabase.rpc('post_iat_marks', { p_student_id: mark.student_id, p_subject_id: mark.subject_id, p_iat_number: mark.iat_number, p_marks_obtained: mark.marks_obtained, p_max_marks: mark.max_marks || 100 });
    if (error) throw error;
    return data;
  },
  bulkPostIATMarks: async (subjectId: string, iatNumber: number, marks: { student_id: string; marks_obtained: number; max_marks?: number }[]) => {
    const { data, error } = await supabase.rpc('bulk_post_iat_marks', { p_subject_id: subjectId, p_iat_number: iatNumber, p_marks: marks });
    if (error) throw error;
    return data;
  },
  listGrades: async (params: { student_id?: string; subject_id?: string; semester?: number }) => {
    let query = supabase.from('semester_grades').select('*, profiles:student_id(id, full_name, roll_number), subjects:subject_id(id, name, code)');
    if (params.student_id) query = query.eq('student_id', params.student_id);
    if (params.subject_id) query = query.eq('subject_id', params.subject_id);
    if (params.semester) query = query.eq('semester', params.semester);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  publishGrades: async (subjectId: string, semester: number) => {
    const { data, error } = await supabase.rpc('publish_grades', { p_subject_id: subjectId, p_semester: semester });
    if (error) throw error;
    return data;
  },
  calculateCGPA: async (studentId: string) => {
    const { data, error } = await supabase.rpc('calculate_cgpa', { p_student_id: studentId });
    if (error) throw error;
    return data;
  },
};

// ---- AI Chat API ----
export const aiChatApi = {
  listSessions: async () => {
    const { data, error } = await supabase.from('ai_chat_sessions')
      .select('*, subjects:subject_id(id, name, code)').order('updated_at', { ascending: false });
    if (error) throw error;
    return data;
  },
  getSession: async (sessionId: string) => {
    const { data, error } = await supabase.from('ai_chat_sessions')
      .select('*, subjects:subject_id(id, name, code)').eq('id', sessionId).maybeSingle();
    if (error) throw error;
    return data;
  },
  createSession: async (params?: { subject_id?: string; title?: string; model?: string }) => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('ai_chat_sessions')
      .insert({ user_id: user?.id || null, subject_id: params?.subject_id || null, title: params?.title || 'New Chat', model_used: params?.model || 'openai/gpt-4o-mini' })
      .select().single();
    if (error) throw error;
    return data;
  },
  listMessages: async (sessionId: string) => {
    const { data, error } = await supabase.from('ai_chat_messages')
      .select('*').eq('session_id', sessionId).order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },
  sendMessage: async (sessionId: string, content: string) => {
    const { error: msgError } = await supabase.from('ai_chat_messages')
      .insert({ session_id: sessionId, role: 'user', content });
    if (msgError) throw msgError;
    const { data: { session } } = await supabase.auth.getSession();
    const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-chat`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${session?.access_token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, messages: [{ role: 'user', content }] }),
    });
    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`AI chat request failed: ${response.status} ${errorBody}`);
    }
    const data = await response.json();
    return data as { role: 'assistant'; content: string; model?: string };
  },
  getModels: async () => {
    const { data, error } = await supabase.from('ai_models')
      .select('*').eq('is_active', true).order('display_name');
    if (error) throw error;
    return data;
  },
};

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
  getMyStats: async (subjectId: string) => {
    const userId = (await supabase.auth.getUser()).data.user!.id;
    const { data, error } = await supabase.rpc('get_attendance_stats', { p_student_id: userId, p_subject_id: subjectId, p_department_id: null });
    if (error) throw error;
    return data;
  },
  getSessionRecords: async (sessionId: string) => {
    const { data, error } = await supabase.from('attendance_records')
      .select('*, profiles:student_id(id, full_name, roll_number)').eq('session_id', sessionId);
    if (error) throw error;
    return data;
  },
};

// ---- Placement API ----
export const placementApi = {
  listCompanies: async () => {
    const { data, error } = await supabase.from('companies').select('*').eq('is_active', true).order('name');
    if (error) throw error;
    return data;
  },
  listDrives: async (params?: { department_id?: string; status?: string }) => {
    let query = supabase.from('placement_drives')
      .select('*, companies:company_id(id, name, logo_url, ctc_min, ctc_max), departments:department_id(id, name)');
    if (params?.department_id) query = query.eq('department_id', params.department_id);
    if (params?.status) query = query.eq('status', params.status);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  createDrive: async (drive: { company_id: string; department_id: string; drive_date: string; start_time?: string; end_time?: string; venue?: string; registration_deadline?: string; eligibility_criteria?: string; max_students?: number }) => {
    const userId = (await supabase.auth.getUser()).data.user!.id;
    const { data, error } = await supabase.from('placement_drives')
      .insert({ ...drive, created_by: userId }).select().single();
    if (error) throw error;
    return data;
  },
  applyToDrive: async (driveId: string, resumeUrl?: string, coverLetter?: string) => {
    const { data, error } = await supabase.rpc('apply_to_drive', { p_drive_id: driveId, p_resume_url: resumeUrl || null, p_cover_letter: coverLetter || null });
    if (error) throw error;
    return data;
  },
  listApplications: async (driveId: string) => {
    const { data, error } = await supabase.from('placement_applications')
      .select('*, profiles:student_id(id, full_name, roll_number)').eq('drive_id', driveId);
    if (error) throw error;
    return data;
  },
  updateApplicationStatus: async (applicationId: string, status: string) => {
    const { error } = await supabase.rpc('update_application_status', { p_application_id: applicationId, p_new_status: status });
    if (error) throw error;
  },
};

// ---- Lab API ----
export const labApi = {
  listLabSessions: async (params?: { subject_id?: string; lab_coordinator_id?: string }) => {
    let query = supabase.from('lab_sessions')
      .select('*, subjects:subject_id(id, name, code), profiles:lab_coordinator_id(id, full_name)');
    if (params?.subject_id) query = query.eq('subject_id', params.subject_id);
    if (params?.lab_coordinator_id) query = query.eq('lab_coordinator_id', params.lab_coordinator_id);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  createLabSession: async (session: { subject_id: string; lab_number: string; session_date: string; start_time: string; end_time: string; experiment_name?: string; experiment_description?: string }) => {
    const { data, error } = await supabase.rpc('create_lab_session', { p_subject_id: session.subject_id, p_lab_number: session.lab_number, p_session_date: session.session_date, p_start_time: session.start_time, p_end_time: session.end_time, p_experiment_name: session.experiment_name || null, p_experiment_description: session.experiment_description || null });
    if (error) throw error;
    return data;
  },
  markLabAttendance: async (labSessionId: string, studentId: string, isPresent: boolean, submissionUrl?: string) => {
    const { data, error } = await supabase.rpc('mark_lab_attendance', { p_lab_session_id: labSessionId, p_student_id: studentId, p_is_present: isPresent, p_submission_url: submissionUrl || null });
    if (error) throw error;
    return data;
  },
  getLabAttendance: async (labSessionId: string) => {
    const { data, error } = await supabase.from('lab_attendance')
      .select('*, profiles:student_id(id, full_name, roll_number)').eq('lab_session_id', labSessionId);
    if (error) throw error;
    return data;
  },
  gradeLabSubmission: async (labAttendanceId: string, grade: string) => {
    const { error } = await supabase.rpc('grade_lab_submission', { p_lab_attendance_id: labAttendanceId, p_grade: grade });
    if (error) throw error;
  },
};
