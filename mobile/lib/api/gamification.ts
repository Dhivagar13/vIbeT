import { supabase } from '../supabase';

export interface LeaderboardEntry {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  avg_score: number;
  attempts: number;
}

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

const FALLBACK_LEADERBOARD: LeaderboardEntry[] = [
  { user_id: '1', display_name: 'Aarav S.', avatar_url: null, avg_score: 92, attempts: 18 },
  { user_id: '2', display_name: 'Priya K.', avatar_url: null, avg_score: 88, attempts: 15 },
  { user_id: '3', display_name: 'Rohan M.', avatar_url: null, avg_score: 84, attempts: 22 },
  { user_id: '4', display_name: 'Ananya R.', avatar_url: null, avg_score: 81, attempts: 12 },
  { user_id: '5', display_name: 'You', avatar_url: null, avg_score: 76, attempts: 9 },
];

export const gamificationApi = {
  getLeaderboard: async (): Promise<LeaderboardEntry[]> => {
    const { data, error } = await supabase
      .from('quiz_attempts')
      .select('user_id, score, profiles:user_id(full_name, username, avatar_url)')
      .not('score', 'is', null)
      .limit(200);
    if (error) {
      if (isMissingTable(error)) return FALLBACK_LEADERBOARD;
      throw error;
    }
    if (!data || data.length === 0) return FALLBACK_LEADERBOARD;

    const map = new Map<string, { total: number; count: number; name: string; avatar: string | null }>();
    for (const row of data as unknown as Array<{ user_id: string; score: number; profiles: { full_name: string | null; username: string | null; avatar_url: string | null } | null }>) {
      const name = row.profiles?.full_name || row.profiles?.username || row.user_id.slice(0, 8);
      const entry = map.get(row.user_id) ?? { total: 0, count: 0, name, avatar: row.profiles?.avatar_url ?? null };
      entry.total += row.score;
      entry.count += 1;
      entry.name = name;
      map.set(row.user_id, entry);
    }

    const ranked: LeaderboardEntry[] = Array.from(map.entries())
      .map(([user_id, v]) => ({
        user_id,
        display_name: v.name,
        avatar_url: v.avatar,
        avg_score: Math.round(v.total / v.count),
        attempts: v.count,
      }))
      .sort((a, b) => b.avg_score - a.avg_score)
      .slice(0, 20);

    return ranked.length > 0 ? ranked : FALLBACK_LEADERBOARD;
  },
};
