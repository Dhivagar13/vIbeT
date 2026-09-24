import { supabase } from '../supabase';

export interface AttemptAnalytics {
  id: string;
  quiz_id: string;
  quiz_title: string;
  score: number | null;
  created_at: string;
}

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

export const analyticsApi = {
  listMyAttempts: async (): Promise<AttemptAnalytics[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    const { data, error } = await supabase
      .from('quiz_attempts')
      .select('id, quiz_id, score, created_at, quizzes:quiz_id(title)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) {
      if (isMissingTable(error)) return [];
      throw error;
    }
    return (data as unknown as Array<{ id: string; quiz_id: string; score: number | null; created_at: string; quizzes: { title: string } | null }>).map((r) => ({
      id: r.id,
      quiz_id: r.quiz_id,
      quiz_title: r.quizzes?.title ?? 'Quiz',
      score: r.score,
      created_at: r.created_at,
    }));
  },
};
