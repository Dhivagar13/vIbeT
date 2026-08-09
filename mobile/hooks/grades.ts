import { useState, useEffect, useCallback } from 'react';
import { gradesApi } from '../lib/api';
import type { IATSchedule, IATMark, SemesterGrade, CGPARecord } from '../lib/types';

export function useIATSchedules(params?: { department_id?: string; semester?: number; subject_id?: string }) {
  const [schedules, setSchedules] = useState<IATSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await gradesApi.listIATSchedules(params);
      setSchedules(data as IATSchedule[]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [params?.department_id, params?.semester, params?.subject_id]);

  useEffect(() => { load(); }, [load]);

  return { schedules, loading, error, refresh: load };
}

export function useIATMarks(subjectId: string | null, iatNumber: number | null) {
  const [marks, setMarks] = useState<IATMark[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!subjectId || !iatNumber) return;
    try {
      setLoading(true);
      const data = await gradesApi.listIATMarks({ subject_id: subjectId, iat_number: iatNumber });
      setMarks(data as IATMark[]);
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [subjectId, iatNumber]);

  useEffect(() => { load(); }, [load]);

  return { marks, loading, refresh: load };
}

export function useStudentGrades(studentId?: string, semester?: number) {
  const [grades, setGrades] = useState<SemesterGrade[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await gradesApi.listGrades({ student_id: studentId, semester });
      setGrades(data as SemesterGrade[]);
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [studentId, semester]);

  useEffect(() => { load(); }, [load]);

  return { grades, loading, refresh: load };
}

export function useCGPA(studentId: string | null) {
  const [cgpa, setCGPA] = useState<CGPARecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!studentId) return;
    try {
      setLoading(true);
      const data = await gradesApi.calculateCGPA(studentId);
      setCGPA(data as CGPARecord[]);
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => { load(); }, [load]);

  return { cgpa, loading, refresh: load };
}
