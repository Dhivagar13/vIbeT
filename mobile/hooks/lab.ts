import { useState, useEffect, useCallback } from 'react';
import { labApi } from '../lib/api';
import type { LabSession, LabAttendance } from '../lib/types';

export function useLabSessions(params?: { subject_id?: string; lab_coordinator_id?: string }) {
  const [sessions, setSessions] = useState<LabSession[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await labApi.listLabSessions(params);
      setSessions(data as LabSession[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [params?.subject_id, params?.lab_coordinator_id]);
  useEffect(() => { load(); }, [load]);
  return { sessions, loading, refresh: load };
}

export function useLabAttendance(labSessionId: string | null) {
  const [attendance, setAttendance] = useState<LabAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!labSessionId) return;
    try {
      setLoading(true);
      const data = await labApi.getLabAttendance(labSessionId);
      setAttendance(data as LabAttendance[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [labSessionId]);
  useEffect(() => { load(); }, [load]);
  return { attendance, loading, refresh: load };
}

export function useMarkLabAttendance() {
  const [loading, setLoading] = useState(false);
  const mark = useCallback(async (labSessionId: string, studentId: string, isPresent: boolean, submissionUrl?: string) => {
    setLoading(true);
    try { return await labApi.markLabAttendance(labSessionId, studentId, isPresent, submissionUrl); }
    finally { setLoading(false); }
  }, []);
  return { mark, loading };
}
