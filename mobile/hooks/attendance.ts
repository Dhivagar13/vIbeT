import { useState, useEffect, useCallback } from 'react';
import { attendanceApi } from '../lib/api';
import type { AttendanceSession, AttendanceRecord, AttendanceStats } from '../lib/types';

export function useAttendanceSessions(params?: { subject_id?: string; department_id?: string; date?: string }) {
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await attendanceApi.listSessions(params);
      setSessions(data as AttendanceSession[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [params?.subject_id, params?.department_id, params?.date]);
  useEffect(() => { load(); }, [load]);
  return { sessions, loading, refresh: load };
}

export function useAttendanceRecords(sessionId: string | null) {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!sessionId) return;
    try {
      setLoading(true);
      const data = await attendanceApi.getSessionRecords(sessionId);
      setRecords(data as AttendanceRecord[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [sessionId]);
  useEffect(() => { load(); }, [load]);
  return { records, loading, refresh: load };
}

export function useSubmitAttendance() {
  const [loading, setLoading] = useState(false);
  const submit = useCallback(async (record: { session_id: string; latitude: number; longitude: number; selfie_url: string }) => {
    setLoading(true);
    try { return await attendanceApi.submitAttendance(record); }
    finally { setLoading(false); }
  }, []);
  return { submit, loading };
}

export function useAttendanceStats(subjectId: string | null) {
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!subjectId) return;
    try {
      setLoading(true);
      const data = await attendanceApi.getMyStats(subjectId);
      setStats(data?.[0] as AttendanceStats || null);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [subjectId]);
  useEffect(() => { load(); }, [load]);
  return { stats, loading, refresh: load };
}
