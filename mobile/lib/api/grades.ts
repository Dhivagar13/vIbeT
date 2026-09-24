import { supabase } from '../supabase';

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

// ---- Grades API ----
export const gradesApi = {
  listIATMarks: async (params: { subject_id: string; iat_number: number }) => {
    const { data, error } = await supabase.from('iat_marks')
      .select('*, profiles:student_id(id, full_name, roll_number), subjects:subject_id(id, name, code)')
      .eq('subject_id', params.subject_id).eq('iat_number', params.iat_number);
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
  listMarksByStudent: async (studentId?: string) => {
    let query = supabase.from('iat_marks').select('marks_obtained, student_id, subject_id, iat_number, max_marks');
    if (studentId) query = query.eq('student_id', studentId);
    const { data, error } = await query.limit(100);
    if (error) {
      if (isMissingTable(error)) return [];
      throw error;
    }
    return data as { marks_obtained: number | null; student_id: string; subject_id: string; iat_number: number; max_marks: number | null }[];
  },
};