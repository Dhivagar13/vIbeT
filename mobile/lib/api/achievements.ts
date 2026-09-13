import { supabase } from '../supabase';

export type AchievementCategory = 'streak' | 'quiz' | 'attendance' | 'skill' | 'placement' | 'social';
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  progress: number;
  total: number;
  unlocked: boolean;
  unlockedAt?: string | null;
  points: number;
}

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

const STATIC_ACHIEVEMENTS: Achievement[] = [
  { id: 'streak-7', title: 'Week Warrior', description: '7-day login streak', icon: 'flame', category: 'streak', rarity: 'rare', progress: 7, total: 7, unlocked: true, unlockedAt: new Date().toISOString(), points: 50 },
  { id: 'streak-30', title: 'Unstoppable', description: '30-day login streak', icon: 'flame-outline', category: 'streak', rarity: 'epic', progress: 12, total: 30, unlocked: false, points: 200 },
  { id: 'quiz-first', title: 'First Blood', description: 'Complete your first quiz', icon: 'help-circle', category: 'quiz', rarity: 'common', progress: 1, total: 1, unlocked: true, unlockedAt: new Date(Date.now() - 86400000 * 5).toISOString(), points: 10 },
  { id: 'quiz-10', title: 'Quiz Master', description: 'Complete 10 quizzes', icon: 'trophy', category: 'quiz', rarity: 'rare', progress: 7, total: 10, unlocked: false, points: 100 },
  { id: 'quiz-perfect', title: 'Perfectionist', description: 'Score 100% on any quiz', icon: 'star', category: 'quiz', rarity: 'epic', progress: 0, total: 1, unlocked: false, points: 80 },
  { id: 'attendance-90', title: 'Always There', description: 'Maintain 90% attendance', icon: 'checkmark-done-circle', category: 'attendance', rarity: 'epic', progress: 84, total: 90, unlocked: false, points: 120 },
  { id: 'attendance-100', title: 'Century', description: '100% attendance in a month', icon: 'calendar', category: 'attendance', rarity: 'legendary', progress: 16, total: 30, unlocked: false, points: 250 },
  { id: 'skill-3', title: 'Polyglot', description: 'Complete 3 skill assessments', icon: 'construct', category: 'skill', rarity: 'rare', progress: 2, total: 3, unlocked: false, points: 60 },
  { id: 'skill-project', title: 'Builder', description: 'Finish a skill project', icon: 'hammer', category: 'skill', rarity: 'rare', progress: 0, total: 1, unlocked: false, points: 70 },
  { id: 'placement-ready', title: 'Job Ready', description: 'Apply to 5 drives', icon: 'briefcase', category: 'placement', rarity: 'rare', progress: 3, total: 5, unlocked: false, points: 90 },
  { id: 'social-doubt', title: 'Helper', description: 'Answer 5 doubts', icon: 'chatbubbles', category: 'social', rarity: 'common', progress: 5, total: 5, unlocked: true, unlockedAt: new Date(Date.now() - 86400000 * 2).toISOString(), points: 40 },
  { id: 'social-discussion', title: 'Conversationalist', description: 'Create 10 discussion threads', icon: 'people', category: 'social', rarity: 'rare', progress: 4, total: 10, unlocked: false, points: 75 },
];

export const achievementsApi = {
  listAchievements: async (): Promise<Achievement[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return STATIC_ACHIEVEMENTS;
    const { data, error } = await supabase
      .from('user_achievements')
      .select('achievement_id, progress, unlocked, unlocked_at')
      .eq('user_id', user.id);
    if (error) {
      if (isMissingTable(error)) return STATIC_ACHIEVEMENTS;
      throw error;
    }
    if (!data || data.length === 0) return STATIC_ACHIEVEMENTS;
    const map = new Map<string, { progress: number; unlocked: boolean; unlocked_at: string | null }>();
    for (const r of data as Array<{ achievement_id: string; progress: number; unlocked: boolean; unlocked_at: string | null }>) {
      map.set(r.achievement_id, { progress: r.progress, unlocked: r.unlocked, unlocked_at: r.unlocked_at });
    }
    return STATIC_ACHIEVEMENTS.map((a) => {
      const ov = map.get(a.id);
      if (!ov) return a;
      return { ...a, progress: ov.progress, unlocked: ov.unlocked, unlockedAt: ov.unlocked_at };
    });
  },
  getAchievement: async (id: string): Promise<Achievement> => {
    const all = await achievementsApi.listAchievements();
    const found = all.find((a) => a.id === id);
    if (!found) throw new Error('Achievement not found');
    return found;
  },
};
