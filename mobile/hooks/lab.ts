import { useState, useEffect, useCallback } from 'react';
import { labApi, type LabAttendanceRecord } from '../lib/api/lab';
import type { LabSession } from '../lib/types';

export function useLabSessions(params?: { subject_id?: string; lab_coordinator_id?: string }) {
  const [sessions, setSessions] = useState<LabSession[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await labApi.listLabSessions(params);
      setSessions(data as LabSession[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [params?.subject_id, params?.lab_coordinator_id]);
  useEffect(() => {
    load();
  }, [load]);
  return { sessions, loading, refresh: load };
}

export function useLabSessionDetail(id?: string) {
  const [session, setSession] = useState<LabSession | null>(null);
  const [attendance, setAttendance] = useState<LabAttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const [s, a] = await Promise.all([labApi.getLabSession(id), labApi.getLabAttendance(id)]);
      setSession(s as LabSession);
      setAttendance(a);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load lab session');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return { session, attendance, loading, error, refresh: load };
}

export function useLabAttendance(labSessionId?: string) {
  const [records, setRecords] = useState<LabAttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!labSessionId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await labApi.getLabAttendance(labSessionId);
      setRecords(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [labSessionId]);
  useEffect(() => {
    load();
  }, [load]);
  return { records, loading, refresh: load };
}
