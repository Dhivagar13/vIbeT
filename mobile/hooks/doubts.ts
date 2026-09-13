import { useState, useEffect, useCallback } from 'react';
import { doubtsApi } from '../lib/api';
import type { Doubt } from '../lib/types';

export function useDoubts() {
  const [doubts, setDoubts] = useState<Doubt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDoubts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await doubtsApi.listDoubts();
      setDoubts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load doubts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDoubts(); }, [fetchDoubts]);

  const ask = useCallback(async (question: string, difficulty: 'easy' | 'medium' | 'hard') => {
    await doubtsApi.askDoubt({ question, difficulty });
    fetchDoubts();
  }, [fetchDoubts]);

  return { doubts, loading, error, refetch: fetchDoubts, ask };
}

/** Lightweight pending doubts count for staff tab badge. */
export function usePendingDoubtsCount(pollMs = 30000) {
  const [count, setCount] = useState(0);
  const fetch = useCallback(async () => {
    try {
      const c = await doubtsApi.countPendingDoubts();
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