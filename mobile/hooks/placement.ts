import { useState, useEffect, useCallback } from 'react';
import { placementApi } from '../lib/api';
import type { Company, PlacementDrive, PlacementApplication } from '../lib/types';

export function useCompanies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const data = await placementApi.listCompanies();
        setCompanies(data as Company[]);
      } catch (e: any) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);
  return { companies, loading };
}

export function usePlacementDrives(params?: { department_id?: string; status?: string }) {
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await placementApi.listDrives(params);
      setDrives(data as PlacementDrive[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [params?.department_id, params?.status]);
  useEffect(() => { load(); }, [load]);
  return { drives, loading, refresh: load };
}

export function usePlacementApplications(driveId: string | null) {
  const [applications, setApplications] = useState<PlacementApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!driveId) return;
    try {
      setLoading(true);
      const data = await placementApi.listApplications(driveId);
      setApplications(data as PlacementApplication[]);
    } catch (e: any) { console.error(e); }
    finally { setLoading(false); }
  }, [driveId]);
  useEffect(() => { load(); }, [load]);
  return { applications, loading, refresh: load };
}

export function useApplyToDrive() {
  const [loading, setLoading] = useState(false);
  const apply = useCallback(async (driveId: string, resumeUrl?: string, coverLetter?: string) => {
    setLoading(true);
    try { return await placementApi.applyToDrive(driveId, resumeUrl, coverLetter); }
    finally { setLoading(false); }
  }, []);
  return { apply, loading };
}
