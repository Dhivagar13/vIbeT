import { useState, useEffect, useCallback } from 'react';
import { mentoringApi } from '../lib/api';
import type { MentoringRequest, MentoringSession } from '../lib/types';

export function useMentoringRequests(asStudent: boolean) {
  const [requests, setRequests] = useState<MentoringRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await mentoringApi.listMyRequests(asStudent);
      setRequests(data as MentoringRequest[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [asStudent]);
  useEffect(() => { load(); }, [load]);
  return { requests, loading, refresh: load };
}

export function useMentoringSessions(requestId: string | null) {
  const [sessions, setSessions] = useState<MentoringSession[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!requestId) return;
    try {
      setLoading(true);
      const data = await mentoringApi.listSessions(requestId);
      setSessions(data as MentoringSession[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [requestId]);
  useEffect(() => { load(); }, [load]);
  return { sessions, loading, refresh: load };
}

export function useRequestMentoring() {
  const [loading, setLoading] = useState(false);
  const request = useCallback(async (req: { mentor_id: string; subject_id?: string; topic: string; description?: string; preferred_date?: string; duration_mins?: number }) => {
    setLoading(true);
    try { return await mentoringApi.requestMentoring(req); }
    finally { setLoading(false); }
  }, []);
  return { request, loading };
}

export function useUpdateMentoringStatus() {
  const [loading, setLoading] = useState(false);
  const updateStatus = useCallback(async (requestId: string, status: string) => {
    setLoading(true);
    try {
      await mentoringApi.updateStatus(requestId, status);
    } finally {
      setLoading(false);
    }
  }, []);
  return { updateStatus, loading };
}
