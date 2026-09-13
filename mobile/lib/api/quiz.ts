import { supabase } from '../supabase';
import type { Quiz, QuizAttempt, QuizGradeResult, QuizAnswerRecord } from '../types';

export const quizApi = {
  listQuizzes: async (): Promise<Quiz[]> => {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*, subjects:subject_id(name, code), profiles:user_id(full_name, username)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Quiz[];
  },

  fetchQuiz: async (id: string): Promise<Quiz> => {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Quiz;
  },

  listAttempts: async (quizId: string, userId: string): Promise<QuizAttempt[]> => {
    const { data, error } = await supabase
      .from('quiz_attempts')
      .select('*')
      .eq('quiz_id', quizId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data as QuizAttempt[]) ?? [];
  },

  gradeAndSubmit: async (quiz: Quiz, answers: Record<number, number>): Promise<QuizGradeResult> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const records: QuizAnswerRecord[] = quiz.questions.map((q, i) => ({
      question: i,
      selected: answers[i] ?? null,
      correct: q.correct,
      is_correct: answers[i] === q.correct,
    }));
    const correctCount = records.filter((r) => r.is_correct).length;
    const total = records.length;
    const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    try {
      await supabase.from('quiz_attempts').insert({
        user_id: user.id,
        quiz_id: quiz.id,
        score: scorePct,
        answers: records,
      });
    } catch (e) {
      console.error('Failed to save quiz attempt:', e);
    }

    return { scorePct, correctCount, total, answers: records };
  },
};