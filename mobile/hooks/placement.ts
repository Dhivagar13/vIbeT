import { useState, useEffect, useCallback } from 'react';
import { placementApi } from '../lib/api';
import type { PlacementDrive } from '../lib/types';
import type { PlacementApplication, PlacementCompany } from '../lib/api/placement';

export function usePlacementDrives(params?: { department_id?: string; status?: string }) {
  const [drives, setDrives] = useState<PlacementDrive[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await placementApi.listDrives(params);
      setDrives(data as PlacementDrive[]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [params?.department_id, params?.status]);
  useEffect(() => { load(); }, [load]);
  return { drives, loading, refresh: load };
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

export function useDriveDetail(id?: string) {
  const [drive, setDrive] = useState<PlacementDrive | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!id) { setLoading(false); return; }
    try {
      setLoading(true);
      setError(null);
      const data = await placementApi.getDrive(id);
      setDrive(data as PlacementDrive);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load drive'); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);
  return { drive, loading, error, refresh: load };
}

export function useMyApplications(userId?: string) {
  const [applications, setApplications] = useState<PlacementApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await placementApi.listMyApplications(userId);
      setApplications(data);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load applications'); }
    finally { setLoading(false); }
  }, [userId]);
  useEffect(() => { load(); }, [load]);
  return { applications, loading, error, refresh: load };
}

export function useCompanies() {
  const [companies, setCompanies] = useState<PlacementCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await placementApi.listCompanies();
      setCompanies(data);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load companies'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { companies, loading, error, refresh: load };
}

export function useCompanyDetail(id?: string) {
  const [company, setCompany] = useState<PlacementCompany | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!id) { setLoading(false); return; }
    try {
      setLoading(true);
      setError(null);
      const data = await placementApi.getCompany(id);
      setCompany(data);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load company'); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);
  return { company, loading, error, refresh: load };
}
