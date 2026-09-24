import { useState, useEffect, useCallback } from 'react';
import { analyticsApi, type AttemptAnalytics } from '../lib/api/analytics';

export function useAnalytics() {
  const [attempts, setAttempts] = useState<AttemptAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await analyticsApi.listMyAttempts();
      setAttempts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  return { attempts, loading, error, refetch: fetchAnalytics };
}
