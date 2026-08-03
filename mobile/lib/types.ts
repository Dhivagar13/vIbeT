export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  role: 'student' | 'faculty' | 'admin';
  department_id: string | null;
  avatar_url: string | null;
  year: number | null;
  semester: number | null;
  batch: string | null;
  contact: string | null;
  bio: string | null;
  skills: string[];
  created_at: string;
}

export interface Item {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  type: string;
  category: string | null;
  subject_id: string | null;
  department_id: string | null;
  file_url: string | null;
  created_at: string;
  updated_at: string;
}
