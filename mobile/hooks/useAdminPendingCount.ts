import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../lib/api';

/** Lightweight pending approvals count for admin tab badge. */
export function useAdminPendingCount(pollMs = 30000) {
  const [count, setCount] = useState(0);
  const fetch = useCallback(async () => {
    try {
      const c = await adminApi.countPendingApprovals();
      setCount(c);
    } catch {
      setCount(0);
    }
  }, []);
  useEffect(() => {
    fetch();
    if (pollMs > 0) {
      const id = setInterval(fetch, pollMs);
      return () => clearInterval(id);
    }
  }, [fetch, pollMs]);
  return { count, refetch: fetch };
}
