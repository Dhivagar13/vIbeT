import { useState, useEffect, useCallback } from 'react';
import { adminApi, adminExtendedApi, profilesApi } from '../lib/api';
import type { AdminStats, Department, Profile } from '../lib/types';

interface AdminUser {
  id: string;
  username: string | null;
  full_name: string | null;
  email: string;
  role: string;
  created_at: string;
}

export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminApi.listUsers();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  return { users, loading, error, refetch: fetchUsers };
}

export function useUpdateUserRole() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateRole = useCallback(async (
    userId: string,
    newRole: string,
    onOptimistic?: (userId: string, newRole: string) => void,
  ) => {
    try {
      setLoading(true);
      setError(null);
      onOptimistic?.(userId, newRole);
      await adminApi.updateRole(userId, newRole);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateRole, loading, error };
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminExtendedApi.getStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminExtendedApi.listDepartments();
      setDepartments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDepartments(); }, [fetchDepartments]);

  return { departments, loading, error, refetch: fetchDepartments };
}

export function useAdminUser(id: string | null) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      try {
        const p = await profilesApi.get(id);
        setProfile(p as Profile);
        setUser({
          id: p.id,
          username: p.username,
          full_name: p.full_name,
          email: (p as unknown as { email?: string }).email ?? '',
          role: p.role,
          created_at: p.created_at,
        });
      } catch {
        const all = await adminApi.listUsers() as AdminUser[];
        const found = all.find((u) => u.id === id) ?? null;
        if (!found) throw new Error('User not found');
        setUser(found);
        try {
          const p = await profilesApi.get(id);
          setProfile(p as Profile);
        } catch {
          setProfile(null);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  return { user, profile, loading, error, refetch: fetchUser };
}
