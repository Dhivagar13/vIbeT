import { supabase } from '../supabase';
import type { Subject } from '../types';

export const subjectsApi = {
  listSubjects: async (): Promise<Subject[]> => {
    const { data, error } = await supabase
      .from('subjects')
      .select('*, departments:department_id(name, code)')
      .order('name');
    if (error) throw error;
    return data as Subject[];
  },
};