import { supabase } from '../supabase';

export interface PlacementCompany {
  id: string;
  name: string;
  description?: string | null;
  logo_url?: string | null;
  website?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  hiring_process?: string | null;
  ctc_min?: number | null;
  ctc_max?: number | null;
  job_roles?: string[] | null;
  eligibility_criteria?: string | null;
  is_active?: boolean | null;
  created_at?: string;
}

export interface PlacementApplication {
  id: string;
  student_id: string;
  drive_id: string;
  resume_url?: string | null;
  cover_letter?: string | null;
  status: string;
  applied_at?: string;
  updated_at?: string;
  placement_drives?: {
    id: string;
    drive_date: string;
    venue?: string | null;
    status: string;
    companies?: { id: string; name: string; logo_url?: string | null; ctc_min?: number | null; ctc_max?: number | null } | null;
  } | null;
}

export const placementApi = {
  listDrives: async (params?: { department_id?: string; status?: string }) => {
    let query = supabase.from('placement_drives')
      .select('*, companies:company_id(id, name, logo_url, ctc_min, ctc_max, website, description, job_roles), departments:department_id(id, name)');
    if (params?.department_id) query = query.eq('department_id', params.department_id);
    if (params?.status) query = query.eq('status', params.status);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },
  getDrive: async (id: string) => {
    const { data, error } = await supabase
      .from('placement_drives')
      .select('*, companies:company_id(id, name, logo_url, ctc_min, ctc_max, website, description, job_roles, hiring_process, eligibility_criteria, contact_email), departments:department_id(id, name)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },
  applyToDrive: async (driveId: string, resumeUrl?: string, coverLetter?: string) => {
    const { data, error } = await supabase.rpc('apply_to_drive', { p_drive_id: driveId, p_resume_url: resumeUrl || null, p_cover_letter: coverLetter || null });
    if (error) throw error;
    return data;
  },
  listMyApplications: async (userId?: string) => {
    let uid = userId;
    if (!uid) {
      const { data: { user } } = await supabase.auth.getUser();
      uid = user?.id;
    }
    if (!uid) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('placement_applications')
      .select('*, placement_drives:drive_id(id, drive_date, venue, status, companies:company_id(id, name, logo_url, ctc_min, ctc_max))')
      .eq('student_id', uid)
      .order('applied_at', { ascending: false });
    if (error) throw error;
    return data as PlacementApplication[];
  },
  listCompanies: async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('id, name, logo_url, website, description, ctc_min, ctc_max, job_roles, is_active, created_at')
      .order('name');
    if (error) throw error;
    return data as PlacementCompany[];
  },
  getCompany: async (id: string) => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as PlacementCompany;
  },
};
