import { supabase } from '../supabase';
import type { Note, QuestionPaper } from '../types';

export type NoteWithMeta = Note & {
  subjects?: { name: string; code: string | null } | null;
  profiles?: { full_name: string | null; username: string | null; avatar_url: string | null } | null;
};

export type PaperWithMeta = QuestionPaper & {
  subjects?: { name: string; code: string | null } | null;
  profiles?: { full_name: string | null; username: string | null; avatar_url: string | null } | null;
};

export const notesApi = {
  listNotes: async (params?: { subject_id?: string }): Promise<NoteWithMeta[]> => {
    let query = supabase
      .from('notes')
      .select('*, subjects:subject_id(name, code), profiles:user_id(full_name, username, avatar_url)')
      .order('created_at', { ascending: false });
    if (params?.subject_id) query = query.eq('subject_id', params.subject_id);
    const { data, error } = await query;
    if (error) throw error;
    return (data as NoteWithMeta[]) ?? [];
  },
  getNote: async (id: string): Promise<NoteWithMeta> => {
    const { data, error } = await supabase
      .from('notes')
      .select('*, subjects:subject_id(name, code), profiles:user_id(full_name, username, avatar_url)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as NoteWithMeta;
  },
  listMyNotes: async (): Promise<NoteWithMeta[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    const { data, error } = await supabase
      .from('notes')
      .select('*, subjects:subject_id(name, code), profiles:user_id(full_name, username, avatar_url)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data as NoteWithMeta[]) ?? [];
  },
  createNote: async (params: {
    title: string;
    description?: string;
    category?: string;
    subject_id?: string | null;
    file_url?: string | null;
    semester?: number | null;
  }): Promise<Note> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('notes')
      .insert({ ...params, user_id: user.id, subject_id: params.subject_id ?? null, category: params.category ?? null, description: params.description ?? null, file_url: params.file_url ?? null, semester: params.semester ?? null })
      .select()
      .single();
    if (error) throw error;
    return data as Note;
  },
  updateNote: async (id: string, params: {
    title?: string;
    description?: string | null;
    category?: string | null;
    subject_id?: string | null;
    file_url?: string | null;
  }): Promise<Note> => {
    const { data, error } = await supabase
      .from('notes')
      .update({ ...params })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Note;
  },
  deleteNote: async (id: string): Promise<void> => {
    const { error } = await supabase.from('notes').delete().eq('id', id);
    if (error) throw error;
  },
};

export const papersApi = {
  listPapers: async (params?: { subject_id?: string; year?: number }): Promise<PaperWithMeta[]> => {
    let query = supabase
      .from('question_papers')
      .select('*, subjects:subject_id(name, code), profiles:user_id(full_name, username, avatar_url)')
      .order('created_at', { ascending: false });
    if (params?.subject_id) query = query.eq('subject_id', params.subject_id);
    if (params?.year) query = query.eq('year', params.year);
    const { data, error } = await query;
    if (error) throw error;
    return (data as PaperWithMeta[]) ?? [];
  },
  getPaper: async (id: string): Promise<PaperWithMeta> => {
    const { data, error } = await supabase
      .from('question_papers')
      .select('*, subjects:subject_id(name, code), profiles:user_id(full_name, username, avatar_url)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as PaperWithMeta;
  },
};
