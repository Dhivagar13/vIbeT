import { supabase } from '../supabase';
import type { AdminStats, Department, Subject } from '../types';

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

  /**
   * Lightweight pending-approvals count for admin badge.
   * Tries pending role then falls back to unverified attendance / mentoring.
   * Never throws - returns 0 on error so tab render is not blocked.
   */
  countPendingApprovals: async (): Promise<number> => {
    try {
      const { count, error } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'pending');
      if (!error && typeof count === 'number' && count > 0) return count;
    } catch {
      // ignore - fallback below
    }
    // Fallback: count pending attendance records (needs admin approval)
    try {
      const { count } = await supabase
        .from('attendance_records')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (typeof count === 'number' && count > 0) return count;
    } catch {
      // ignore
    }
    // Fallback: pending mentoring requests
    try {
      const { count } = await supabase
        .from('mentoring_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (typeof count === 'number') return count ?? 0;
    } catch {
      // ignore
    }
    return 0;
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