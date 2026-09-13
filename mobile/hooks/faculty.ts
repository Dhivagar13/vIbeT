import { useState, useEffect, useCallback } from 'react';
import { profilesApi, gradesApi, staffApi, doubtsApi, assignmentsApi } from '../lib/api';
import type { Profile, SemesterGrade, CGPARecord, AssignmentSubmission } from '../lib/types';

export function useFacultyStudents(departmentId?: string | null) {
  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const all = await profilesApi.list() as Profile[];
      let filtered = all.filter((p) => p.role === 'student');
      if (departmentId) filtered = filtered.filter((p) => p.department_id === departmentId);
      setStudents(filtered);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  return { students, loading, error, refetch: fetchStudents };
}

export function useFacultyStudentDetail(studentId: string | null) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [grades, setGrades] = useState<SemesterGrade[]>([]);
  const [cgpa, setCgpa] = useState<CGPARecord[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!studentId) return;
    try {
      setLoading(true);
      setError(null);
      const [p, g, c] = await Promise.all([
        profilesApi.get(studentId).catch(() => null),
        gradesApi.listGrades({ student_id: studentId }).catch(() => []),
        gradesApi.calculateCGPA(studentId).catch(() => []),
      ]);
      setProfile(p as Profile | null);
      setGrades((g as SemesterGrade[]) ?? []);
      setCgpa((c as CGPARecord[]) ?? []);
      try {
        const subs = await assignmentsApi.listSubmissionsByStudent(studentId);
        setSubmissions((subs as unknown as AssignmentSubmission[]) ?? []);
      } catch {
        setSubmissions([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load student details');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => { fetchDetail(); }, [fetchDetail]);

  return { profile, grades, cgpa, submissions, loading, error, refetch: fetchDetail };
}

export function useFacultyReports() {
  const [data, setData] = useState<{
    totalAttempts: number;
    doubtsTotal: number;
    doubtsPending: number;
    iatAvg: number | null;
    attemptsByQuiz: { quizId: string; count: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [attempts, doubts, pending] = await Promise.all([
        staffApi.listAttempts().catch(() => []),
        doubtsApi.listDoubts().catch(() => []),
        doubtsApi.countPendingDoubts().catch(() => 0),
      ]);
      const counts = new Map<string, number>();
      for (const a of attempts) counts.set(a.quiz_id, (counts.get(a.quiz_id) ?? 0) + 1);
      const attemptsByQuiz = Array.from(counts.entries()).map(([quizId, count]) => ({ quizId, count }));
      let iatAvg: number | null = null;
      try {
        const marks = await gradesApi.listMarksByStudent();
        if (marks && marks.length > 0) {
          const vals = (marks as { marks_obtained: number | null }[]).filter((m) => m.marks_obtained !== null).map((m) => m.marks_obtained as number);
          if (vals.length > 0) iatAvg = vals.reduce((a, b) => a + b, 0) / vals.length;
        }
      } catch {
        iatAvg = null;
      }
      setData({
        totalAttempts: attempts.length,
        doubtsTotal: doubts.length,
        doubtsPending: pending,
        iatAvg,
        attemptsByQuiz,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  return { data, loading, error, refetch: fetchReports };
}
