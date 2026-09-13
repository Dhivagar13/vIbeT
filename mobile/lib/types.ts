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
  departments?: { name: string; code: string | null } | null;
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
  subjects?: { name: string; code: string | null } | null;
  answers?: { count: number }[] | null;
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
  subjects?: { name: string; code: string | null } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
}

export interface QuizAnswerRecord {
  question: number;
  selected: number | null;
  correct: number;
  is_correct: boolean;
}

export interface QuizGradeResult {
  scorePct: number;
  correctCount: number;
  total: number;
  answers: QuizAnswerRecord[];
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string | null;
  type: 'announcement' | 'quiz' | 'doubt' | 'grade' | 'note' | 'mentoring';
  reference_id: string | null;
  is_read: boolean;
  created_at: string;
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

export interface TimetableSlot {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  subject_id: string | null;
  faculty_id: string | null;
  room: string | null;
  slot_type: 'lecture' | 'lab' | 'tutorial' | 'break' | 'free';
  created_at: string;
  subjects?: { name: string; code: string | null } | null;
  profiles?: { full_name: string | null; username: string | null; avatar_url: string | null } | null;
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

export interface Assignment {
  id: string;
  title: string;
  description: string | null;
  subject_id: string | null;
  due_date: string | null;
  max_marks: number;
  created_by: string;
  created_at: string;
  attachment_url: string | null;
  subjects?: { name: string; code: string | null } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  submitted_at: string;
  content: string | null;
  file_url: string | null;
  marks: number | null;
  feedback: string | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface SkillAssessmentQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation?: string | null;
}

export interface SkillAssessment {
  id: string;
  skill_id: string | null;
  title: string;
  description: string | null;
  questions: SkillAssessmentQuestion[];
  duration_mins: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  created_at: string;
  skills?: { name: string; category: string | null } | null;
}

export interface SkillResultAnswer {
  question: number;
  selected: number | null;
  correct: number;
  is_correct: boolean;
}

export interface SkillResult {
  id: string;
  assessment_id: string;
  user_id: string;
  score: number;
  answers: SkillResultAnswer[];
  completed_at: string;
  created_at: string;
  skill_assessments?: { title: string; skill_id: string | null; level: string } | null;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export interface SkillProject {
  id: string;
  skill_id: string | null;
  title: string;
  description: string | null;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimated_hours: number;
  tags: string[];
  created_at: string;
  skills?: { name: string; category: string | null } | null;
}

export interface SkillLeaderboardEntry {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  avg_score: number;
  attempts: number;
}
