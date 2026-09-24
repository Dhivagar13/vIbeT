import { useState, useEffect, useCallback } from 'react';
import { staffApi, doubtsApi } from '../lib/api';
import type { Doubt, Answer, QuizAttemptWithUser } from '../lib/types';

// ---- Doubts ----
export function useStaffDoubts() {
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

  return { doubts, loading, error, refetch: fetchDoubts };
}

// ---- Quiz Attempts ----
export function useQuizAttempts(quizId?: string) {
  const [attempts, setAttempts] = useState<QuizAttemptWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAttempts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await staffApi.listAttempts(quizId);
      setAttempts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load attempts');
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => { fetchAttempts(); }, [fetchAttempts]);

  return { attempts, loading, error, refetch: fetchAttempts };
}
