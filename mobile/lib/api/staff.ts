import { supabase } from '../supabase';
import { doubtsApi } from './doubts';
import type { QuizAttemptWithUser, QuizQuestion } from '../types';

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
  listDoubts: doubtsApi.listDoubts,
  answerDoubt: doubtsApi.answerDoubt,
  resolveDoubt: doubtsApi.resolveDoubt,
  listAnswers: doubtsApi.listAnswers,

  countMyAnnouncements: async (): Promise<number> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;
    const { count, error } = await supabase
      .from('announcements')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id);
    if (error) throw error;
    return count ?? 0;
  },

  countMyNotes: async (): Promise<number> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;
    const { count, error } = await supabase
      .from('notes')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id);
    if (error) throw error;
    return count ?? 0;
  },
};