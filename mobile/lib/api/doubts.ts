import { supabase } from '../supabase';
import type { Doubt, Answer } from '../types';

export const doubtsApi = {
  listDoubts: async (): Promise<Doubt[]> => {
    const { data, error } = await supabase
      .from('doubts')
      .select('*, profiles:user_id(full_name, username), subjects:subject_id(name, code), answers(count)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Doubt[];
  },

  countPendingDoubts: async (): Promise<number> => {
    const { count, error } = await supabase
      .from('doubts')
      .select('id', { count: 'exact', head: true })
      .eq('resolved', false);
    if (error) throw error;
    return count ?? 0;
  },

  listAnswers: async (doubtId: string): Promise<Answer[]> => {
    const { data, error } = await supabase
      .from('answers')
      .select('*, profiles:user_id(full_name, username)')
      .eq('doubt_id', doubtId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data as Answer[];
  },

  askDoubt: async (params: { question: string; difficulty: 'easy' | 'medium' | 'hard' }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('doubts')
      .insert({ user_id: user.id, question: params.question, difficulty: params.difficulty })
      .select()
      .single();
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
};