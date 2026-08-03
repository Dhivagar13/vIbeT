import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../lib/api';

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
