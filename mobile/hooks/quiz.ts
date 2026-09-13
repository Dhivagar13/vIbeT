import { useState, useEffect, useCallback } from 'react';
import { quizApi } from '../lib/api';
import type { Quiz, QuizAttempt, QuizGradeResult } from '../lib/types';

export function useQuizzes() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuizzes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await quizApi.listQuizzes();
      setQuizzes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchQuizzes(); }, [fetchQuizzes]);

  return { quizzes, loading, error, refetch: fetchQuizzes };
}

export function useQuizDetail(id: string | undefined) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuiz = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await quizApi.fetchQuiz(id);
      setQuiz(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchQuiz(); }, [fetchQuiz]);

  return { quiz, loading, error, refetch: fetchQuiz };
}

// ---- Quiz Attempt ----
interface UseQuizAttemptOptions {
  quizId: string;
  userId: string;
}

export function useQuizAttempt({ quizId, userId }: UseQuizAttemptOptions) {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchAttempts = useCallback(async () => {
    if (!quizId || !userId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await quizApi.listAttempts(quizId, userId);
      setAttempts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load attempts');
    } finally {
      setLoading(false);
    }
  }, [quizId, userId]);

  useEffect(() => { fetchAttempts(); }, [fetchAttempts]);

  const submitQuiz = useCallback(
    async (answers: Record<number, number>): Promise<QuizGradeResult | null> => {
      if (!quizId || !userId) {
        setError('Quiz ID and User ID are required');
        return null;
      }
      try {
        setSubmitting(true);
        setError(null);

        const quiz = await quizApi.fetchQuiz(quizId);
        const result = await quizApi.gradeAndSubmit(quiz, answers);

        fetchAttempts();
        return result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to submit quiz');
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [quizId, userId, fetchAttempts]
  );

  return {
    data: attempts,
    loading,
    submitting,
    error,
    refetch: fetchAttempts,
    submitQuiz,
  };
}