import { useState, useEffect, useCallback } from 'react';
import { attendanceApi } from '../lib/api';
import type { AttendanceSession } from '../lib/types';

export function useAttendanceSessions(params?: { subject_id?: string; department_id?: string; date?: string }) {
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await attendanceApi.listSessions(params);
      setSessions(data as AttendanceSession[]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [params?.subject_id, params?.department_id, params?.date]);
  useEffect(() => { load(); }, [load]);
  return { sessions, loading, refresh: load };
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
