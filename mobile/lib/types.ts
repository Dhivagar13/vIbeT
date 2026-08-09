export type UserRole = 'student' | 'faculty' | 'admin' | 'hod' | 'assistant_hod' | 'exam_cell_coordinator' | 'lab_coordinator' | 'placement_coordinator';

export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  role: UserRole;
  department_id: string | null;
  avatar_url: string | null;
  year: number | null;
  semester: number | null;
  batch: string | null;
  contact: string | null;
  bio: string | null;
  skills: string[];
  created_at: string;
  domain?: string | null;
  interests?: string[] | null;
  core_programming_language?: string | null;
  github_url?: string | null;
  linkedin_url?: string | null;
  roll_number?: string | null;
  parent_contact?: string | null;
  specialization?: string | null;
  employee_id?: string | null;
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

export interface Department {
  id: string;
  name: string;
  code: string | null;
  created_at: string;
}

export interface Subject {
  id: string;
  department_id: string | null;
  name: string;
  code: string | null;
  created_at: string;
}

export interface Note {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  category: string | null;
  description: string | null;
  file_url: string | null;
  semester: number | null;
  created_at: string;
}

export interface QuestionPaper {
  id: string;
  user_id: string;
  subject_id: string | null;
  year: number;
  exam_type: string;
  university: string | null;
  file_url: string | null;
  created_at: string;
}

export interface Announcement {
  id: string;
  user_id: string;
  department_id: string | null;
  title: string;
  body: string | null;
  category: string | null;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  created_at: string;
}

export interface Doubt {
  id: string;
  user_id: string;
  subject_id: string | null;
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  resolved: boolean;
  created_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface Answer {
  id: string;
  doubt_id: string;
  user_id: string;
  body: string;
  is_best: boolean;
  created_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface Quiz {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string | null;
  duration_mins: number | null;
  questions: QuizQuestion[];
  created_at: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number | null;
  answers: Record<string, unknown>[];
  created_at: string;
  quizzes?: { title: string } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface QuizAttemptWithUser {
  id: string;
  quiz_id: string;
  quiz_title: string;
  user_id: string;
  user_name: string;
  user_email: string;
  score: number | null;
  created_at: string;
}

export interface AdminStats {
  total_users: number;
  total_students: number;
  total_faculty: number;
  total_admins: number;
  total_notes: number;
  total_papers: number;
  total_announcements: number;
  total_quizzes: number;
  total_doubts: number;
  pending_doubts: number;
  total_answers: number;
  total_attempts: number;
}

export interface DiscussionThread {
  id: string;
  subject_id?: string | null;
  department_id?: string | null;
  user_id: string;
  title: string;
  body?: string | null;
  category: string;
  is_pinned: boolean;
  is_locked: boolean;
  is_staff_only: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
  profiles?: { full_name: string | null; username: string | null; avatar_url: string | null } | null;
  subjects?: { name: string; code: string | null } | null;
  departments?: { name: string } | null;
  reply_count?: number | null;
}

export interface DiscussionReply {
  id: string;
  thread_id: string;
  user_id: string;
  parent_reply_id?: string | null;
  body: string;
  is_staff_answer: boolean;
  created_at: string;
  updated_at: string;
  profiles?: { full_name: string | null; username: string | null; avatar_url: string | null } | null;
}

export interface IATSchedule {
  id: string;
  department_id: string;
  semester: number;
  iat_number: number;
  subject_id: string;
  exam_date: string;
  start_time: string;
  end_time: string;
  room_number?: string | null;
  invigilator_id?: string | null;
  created_by?: string | null;
  is_published: boolean;
  published_at?: string | null;
  created_at: string;
  subjects?: { name: string; code: string | null } | null;
  departments?: { name: string } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface IATMark {
  id: string;
  student_id: string;
  subject_id: string;
  iat_number: number;
  marks_obtained?: number | null;
  max_marks: number;
  iat_schedule_id?: string | null;
  posted_by?: string | null;
  posted_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
  subjects?: { name: string; code: string | null } | null;
}

export interface SemesterGrade {
  id: string;
  student_id: string;
  subject_id: string;
  semester: number;
  iat1_marks?: number | null;
  iat2_marks?: number | null;
  iat3_marks?: number | null;
  internal_avg?: number | null;
  external_marks?: number | null;
  total_marks?: number | null;
  grade?: string | null;
  grade_points?: number | null;
  is_published: boolean;
  published_by?: string | null;
  published_at?: string | null;
  created_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
  subjects?: { name: string; code: string | null } | null;
}

export interface CGPARecord {
  id: string;
  student_id: string;
  semester: number;
  sgpa?: number | null;
  cgpa?: number | null;
  total_credits?: number | null;
  calculated_at: string;
}

export interface NoteVersion {
  id: string;
  note_id: string;
  version: number;
  title?: string | null;
  description?: string | null;
  file_url?: string | null;
  file_type?: string | null;
  file_size?: number | null;
  uploaded_by?: string | null;
  created_at: string;
}

export interface AIChatSession {
  id: string;
  user_id: string;
  subject_id?: string | null;
  title?: string | null;
  model_used: string;
  system_prompt?: string | null;
  total_tokens: number;
  created_at: string;
  updated_at: string;
  subjects?: { name: string; code: string | null } | null;
}

export interface AIChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  tokens_used?: number | null;
  model_used?: string | null;
  created_at: string;
}

export interface AIModel {
  id: string;
  model_id: string;
  display_name: string;
  description?: string | null;
  max_tokens?: number | null;
  cost_per_1k_tokens?: number | null;
  is_active: boolean;
  created_at: string;
}

export interface MentoringRequest {
  id: string;
  student_id: string;
  mentor_id: string;
  subject_id?: string | null;
  topic: string;
  description?: string | null;
  preferred_date?: string | null;
  duration_mins: number;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  chat_room_id?: string | null;
  created_at: string;
  updated_at: string;
  student?: { full_name: string | null; username: string | null } | null;
  mentor?: { full_name: string | null; username: string | null } | null;
  subjects?: { name: string; code: string | null } | null;
}

export interface MentoringSession {
  id: string;
  request_id: string;
  scheduled_at: string;
  duration_mins?: number | null;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  mentor_notes?: string | null;
  student_feedback?: string | null;
  rating?: number | null;
  created_at: string;
}

export interface AttendanceLocation {
  id: string;
  department_id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  is_active: boolean;
  created_by?: string | null;
  created_at: string;
  departments?: { name: string } | null;
}

export interface AttendanceSession {
  id: string;
  subject_id: string;
  department_id: string;
  faculty_id: string;
  session_date: string;
  start_time: string;
  end_time: string;
  location_id?: string | null;
  is_lab_session: boolean;
  lab_number?: string | null;
  is_active: boolean;
  qr_code?: string | null;
  created_at: string;
  subjects?: { name: string; code: string | null } | null;
  departments?: { name: string } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  subject_id: string;
  department_id: string;
  session_id: string;
  location_id?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  selfie_url: string;
  selfie_timestamp: string;
  distance_meters?: number | null;
  is_within_geofence?: boolean | null;
  verified_by?: string | null;
  verified_at?: string | null;
  status: 'pending' | 'verified' | 'rejected' | 'late';
  created_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
  subjects?: { name: string; code: string | null } | null;
}

export interface AttendanceStats {
  total_sessions: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  percentage: number;
}

export interface Company {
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
  drive_date?: string | null;
  drive_mode?: string | null;
  registration_deadline?: string | null;
  is_active: boolean;
  created_by?: string | null;
  created_at: string;
}

export interface PlacementDrive {
  id: string;
  company_id: string;
  department_id: string;
  drive_date: string;
  start_time?: string | null;
  end_time?: string | null;
  venue?: string | null;
  registration_deadline?: string | null;
  eligibility_criteria?: string | null;
  max_students?: number | null;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  created_by?: string | null;
  created_at: string;
  companies?: { id: string; name: string; logo_url: string | null; ctc_min?: number | null; ctc_max?: number | null } | null;
  departments?: { name: string } | null;
}

export interface PlacementApplication {
  id: string;
  student_id: string;
  drive_id: string;
  resume_url?: string | null;
  cover_letter?: string | null;
  status: 'applied' | 'shortlisted' | 'interviewed' | 'selected' | 'rejected' | 'withdrawn';
  round_status?: string | null;
  applied_at: string;
  updated_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
  placement_drives?: { drive_date: string; companies?: { name: string } | null } | null;
}

export interface PlacementResult {
  id: string;
  application_id: string;
  student_id: string;
  company_id: string;
  role_offered?: string | null;
  ctc_offered?: number | null;
  joining_date?: string | null;
  offer_letter_url?: string | null;
  created_at: string;
  companies?: { name: string } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface LabSession {
  id: string;
  subject_id: string;
  lab_coordinator_id: string;
  lab_number: string;
  session_date: string;
  start_time: string;
  end_time: string;
  experiment_name?: string | null;
  experiment_description?: string | null;
  required_equipment?: string | null;
  max_students?: number | null;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  created_at: string;
  subjects?: { name: string; code: string | null } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface LabAttendance {
  id: string;
  lab_session_id: string;
  student_id: string;
  is_present: boolean;
  submission_url?: string | null;
  graded_by?: string | null;
  grade?: string | null;
  submitted_at?: string | null;
  created_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
}
