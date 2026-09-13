import { useState, useEffect, useCallback } from 'react';
import { assignmentsApi, type AssignmentWithMeta, type SubmissionWithMeta } from '../lib/api/assignments';

export function useAssignments(subjectId?: string) {
  const [assignments, setAssignments] = useState<AssignmentWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await assignmentsApi.listAssignments(subjectId);
      setAssignments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  useEffect(() => { fetchAssignments(); }, [fetchAssignments]);

  return { assignments, loading, error, refetch: fetchAssignments };
}

export function useAssignmentDetail(id: string | undefined) {
  const [assignment, setAssignment] = useState<AssignmentWithMeta | null>(null);
  const [mySubmission, setMySubmission] = useState<SubmissionWithMeta | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const [a, mine] = await Promise.all([
        assignmentsApi.getAssignment(id),
        assignmentsApi.mySubmission(id),
      ]);
      setAssignment(a);
      setMySubmission(mine);
      try {
        const subs = await assignmentsApi.listSubmissions(id);
        setSubmissions(subs);
      } catch {
        setSubmissions([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load assignment');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchDetail(); }, [fetchDetail]);

  return { assignment, mySubmission, submissions, loading, error, refetch: fetchDetail };
}

export function useSubmitAssignment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(async (params: { assignmentId: string; content?: string; fileUrl?: string }) => {
    try {
      setLoading(true);
      setError(null);
      const result = await assignmentsApi.submitAssignment(params);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to submit';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submit, loading, error };
}

export function useGradeSubmission() {
  const [loading, setLoading] = useState(false);

  const grade = useCallback(async (submissionId: string, marks: number, feedback?: string) => {
    try {
      setLoading(true);
      await assignmentsApi.gradeSubmission(submissionId, marks, feedback);
    } finally {
      setLoading(false);
    }
  }, []);

  return { grade, loading };
}
