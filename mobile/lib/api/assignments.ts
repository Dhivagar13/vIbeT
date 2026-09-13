import { supabase } from '../supabase';
import type { Assignment, AssignmentSubmission } from '../types';

export type AssignmentWithMeta = Assignment & {
  subjects?: { name: string; code: string | null } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
};

export type SubmissionWithMeta = AssignmentSubmission & {
  profiles?: { full_name: string | null; username: string | null } | null;
  assignments?: { id: string; title: string; subject_id: string | null; due_date: string | null; max_marks: number } | null;
};

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

export const assignmentsApi = {
  listAssignments: async (subjectId?: string): Promise<AssignmentWithMeta[]> => {
    let query = supabase
      .from('assignments')
      .select('*, subjects:subject_id(name, code), profiles:created_by(full_name, username)')
      .order('due_date', { ascending: true, nullsFirst: false });
    if (subjectId) query = query.eq('subject_id', subjectId);
    const { data, error } = await query;
    if (error) {
      if (isMissingTable(error)) return [];
      throw error;
    }
    return (data as AssignmentWithMeta[]) ?? [];
  },

  getAssignment: async (id: string): Promise<AssignmentWithMeta | null> => {
    const { data, error } = await supabase
      .from('assignments')
      .select('*, subjects:subject_id(name, code), profiles:created_by(full_name, username)')
      .eq('id', id)
      .single();
    if (error) {
      if (isMissingTable(error)) return null;
      throw error;
    }
    return data as AssignmentWithMeta;
  },

  createAssignment: async (params: {
    title: string;
    description?: string;
    subject_id?: string | null;
    due_date?: string | null;
    max_marks: number;
    attachment_url?: string | null;
  }): Promise<Assignment> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('assignments')
      .insert({
        title: params.title,
        description: params.description ?? null,
        subject_id: params.subject_id ?? null,
        due_date: params.due_date ?? null,
        max_marks: params.max_marks,
        attachment_url: params.attachment_url ?? null,
        created_by: user.id,
      })
      .select()
      .single();
    if (error) {
      if (isMissingTable(error)) throw new Error('Assignments not yet available');
      throw error;
    }
    return data as Assignment;
  },

  deleteAssignment: async (id: string): Promise<void> => {
    const { error } = await supabase.from('assignments').delete().eq('id', id);
    if (error) {
      if (isMissingTable(error)) return;
      throw error;
    }
  },

  submitAssignment: async (params: { assignmentId: string; content?: string; fileUrl?: string }): Promise<AssignmentSubmission> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('assignment_submissions')
      .upsert(
        {
          assignment_id: params.assignmentId,
          student_id: user.id,
          content: params.content ?? null,
          file_url: params.fileUrl ?? null,
          submitted_at: new Date().toISOString(),
        },
        { onConflict: 'assignment_id,student_id' }
      )
      .select()
      .single();
    if (error) {
      if (isMissingTable(error)) throw new Error('Assignments not yet available');
      throw error;
    }
    return data as AssignmentSubmission;
  },

  listSubmissions: async (assignmentId: string): Promise<SubmissionWithMeta[]> => {
    const { data, error } = await supabase
      .from('assignment_submissions')
      .select('*, profiles:student_id(full_name, username)')
      .eq('assignment_id', assignmentId)
      .order('submitted_at', { ascending: false });
    if (error) {
      if (isMissingTable(error)) return [];
      throw error;
    }
    return (data as SubmissionWithMeta[]) ?? [];
  },

  mySubmission: async (assignmentId: string): Promise<SubmissionWithMeta | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from('assignment_submissions')
      .select('*, profiles:student_id(full_name, username)')
      .eq('assignment_id', assignmentId)
      .eq('student_id', user.id)
      .maybeSingle();
    if (error) {
      if (isMissingTable(error)) return null;
      throw error;
    }
    return data as SubmissionWithMeta | null;
  },

  gradeSubmission: async (submissionId: string, marks: number, feedback?: string): Promise<void> => {
    const { error } = await supabase
      .from('assignment_submissions')
      .update({ marks, feedback: feedback ?? null })
      .eq('id', submissionId);
    if (error) {
      if (isMissingTable(error)) return;
      throw error;
    }
  },

  listSubmissionsByStudent: async (studentId: string, limit = 10): Promise<SubmissionWithMeta[]> => {
    const { data, error } = await supabase
      .from('assignment_submissions')
      .select('*, profiles:student_id(full_name, username), assignments:assignment_id(id, title, subject_id, due_date, max_marks)')
      .eq('student_id', studentId)
      .order('submitted_at', { ascending: false })
      .limit(limit);
    if (error) {
      if (isMissingTable(error)) return [];
      throw error;
    }
    return (data as unknown as SubmissionWithMeta[]) ?? [];
  },

  getStudentSubmissions: async (studentId: string, limit = 10): Promise<SubmissionWithMeta[]> => {
    const { data, error } = await supabase
      .from('assignment_submissions')
      .select('*, profiles:student_id(full_name, username), assignments:assignment_id(id, title, subject_id, due_date, max_marks)')
      .eq('student_id', studentId)
      .order('submitted_at', { ascending: false })
      .limit(limit);
    if (error) {
      if (isMissingTable(error)) return [];
      throw error;
    }
    return (data as unknown as SubmissionWithMeta[]) ?? [];
  },
};
