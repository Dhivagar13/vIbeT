import { supabase } from '../supabase';
import type { SkillAssessment, SkillResult, SkillProject, SkillLeaderboardEntry, SkillResultAnswer } from '../types';

export interface SkillRecord {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  level?: string | null;
  created_at: string;
}

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

const FALLBACK_SKILLS: SkillRecord[] = [
  { id: 's1', name: 'Data Structures', category: 'Technical', description: 'Arrays, trees, graphs and algorithms', level: 'Intermediate', created_at: new Date().toISOString() },
  { id: 's2', name: 'System Design', category: 'Technical', description: 'Scalable architectures and patterns', level: 'Beginner', created_at: new Date().toISOString() },
  { id: 's3', name: 'Communication', category: 'Soft Skills', description: 'Presentation and interpersonal skills', level: 'Advanced', created_at: new Date().toISOString() },
  { id: 's4', name: 'Leadership', category: 'Soft Skills', description: 'Team management and decision making', level: 'Beginner', created_at: new Date().toISOString() },
  { id: 's5', name: 'Machine Learning', category: 'Technical', description: 'Models, training and deployment', level: 'Intermediate', created_at: new Date().toISOString() },
  { id: 's6', name: 'Product Thinking', category: 'Technical', description: 'Discovery, roadmap and execution', level: 'Beginner', created_at: new Date().toISOString() },
];

const FALLBACK_ASSESSMENTS: SkillAssessment[] = [
  {
    id: 'a1',
    skill_id: 's1',
    title: 'Data Structures - Foundations',
    description: 'Test your grasp of arrays, linked lists and complexity analysis',
    level: 'Beginner',
    duration_mins: 12,
    created_at: new Date().toISOString(),
    questions: [
      { question: 'What is the time complexity of binary search on a sorted array?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], correct: 1, explanation: 'Binary search halves the search space each step.' },
      { question: 'Which structure uses LIFO ordering?', options: ['Queue', 'Stack', 'Heap', 'Graph'], correct: 1 },
      { question: 'Best case for quicksort?', options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'], correct: 1 },
      { question: 'Which is NOT a linear data structure?', options: ['Array', 'Linked List', 'Tree', 'Queue'], correct: 2 },
      { question: 'Time to access element by index in array?', options: ['O(n)', 'O(1)', 'O(log n)', 'O(n^2)'], correct: 1 },
    ],
  },
  {
    id: 'a2',
    skill_id: 's1',
    title: 'Data Structures - Advanced',
    description: 'Graphs, trees and dynamic programming essentials',
    level: 'Advanced',
    duration_mins: 20,
    created_at: new Date().toISOString(),
    questions: [
      { question: 'Which traversal gives sorted order for BST?', options: ['Preorder', 'Inorder', 'Postorder', 'Level order'], correct: 1 },
      { question: 'Dijkstra fails with?', options: ['Negative weights', 'Dense graph', 'Undirected graph', 'Large graph'], correct: 0 },
      { question: 'Space complexity of adjacency matrix for n nodes?', options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(n^3)'], correct: 2 },
      { question: 'Which is stable sort?', options: ['QuickSort', 'HeapSort', 'MergeSort', 'SelectionSort'], correct: 2 },
    ],
  },
  {
    id: 'a3',
    skill_id: 's2',
    title: 'System Design - Scalability',
    description: 'Load balancing, caching and database scaling patterns',
    level: 'Intermediate',
    duration_mins: 15,
    created_at: new Date().toISOString(),
    questions: [
      { question: 'Which pattern reduces read latency for hot keys?', options: ['Sharding', 'Caching', 'Queueing', 'Polling'], correct: 1 },
      { question: 'CAP theorem: you can have at most?', options: ['1 of 3', '2 of 3', '3 of 3', 'None'], correct: 1 },
      { question: 'Best for horizontal scaling of writes?', options: ['Vertical scaling', 'Sharding', 'CDN', 'Indexing'], correct: 1 },
    ],
  },
  {
    id: 'a4',
    skill_id: 's3',
    title: 'Communication - Effective Delivery',
    description: 'Assess clarity, structure and audience awareness',
    level: 'Beginner',
    duration_mins: 10,
    created_at: new Date().toISOString(),
    questions: [
      { question: 'Active listening includes?', options: ['Interrupting', 'Paraphrasing', 'Multitasking', 'Avoiding eye contact'], correct: 1 },
      { question: 'Best opening for a presentation?', options: ['Apology', 'Hook / story', 'Long agenda', 'Silence'], correct: 1 },
    ],
  },
  {
    id: 'a5',
    skill_id: 's5',
    title: 'Machine Learning - Core Concepts',
    description: 'Supervised vs unsupervised and evaluation',
    level: 'Intermediate',
    duration_mins: 15,
    created_at: new Date().toISOString(),
    questions: [
      { question: 'Which is unsupervised?', options: ['Classification', 'Regression', 'Clustering', 'Ranking'], correct: 2 },
      { question: 'Overfitting is reduced by?', options: ['More parameters', 'Regularization', 'Less data', 'More epochs always'], correct: 1 },
      { question: 'Metric for imbalanced classification?', options: ['Accuracy only', 'F1 score', 'MSE', 'R2'], correct: 1 },
    ],
  },
  {
    id: 'a6',
    skill_id: 's6',
    title: 'Product Thinking - Discovery',
    description: 'Problem framing and prioritization frameworks',
    level: 'Beginner',
    duration_mins: 10,
    created_at: new Date().toISOString(),
    questions: [
      { question: 'RICE stands for?', options: ['Reach Impact Confidence Effort', 'Rate Interest Cost Effort', 'Reach Input Control Effort', 'Risk Impact Cost Effort'], correct: 0 },
      { question: 'Best discovery artifact?', options: ['PRD only', 'User interview insights', 'Roadmap slide', 'Budget sheet'], correct: 1 },
    ],
  },
];

let localResults: SkillResult[] = [];

const FALLBACK_PROJECTS: SkillProject[] = [
  { id: 'p1', skill_id: 's1', title: 'Visualize Sorting Algorithms', description: 'Build an interactive visualizer for 4 sorting algorithms with step controls', difficulty: 'Intermediate', estimated_hours: 8, tags: ['React', 'Algorithms', 'Canvas'], created_at: new Date().toISOString() },
  { id: 'p2', skill_id: 's2', title: 'Design URL Shortener', description: 'Spec, API design and prototype a scalable URL shortener with analytics', difficulty: 'Advanced', estimated_hours: 12, tags: ['System Design', 'API', 'Caching'], created_at: new Date().toISOString() },
  { id: 'p3', skill_id: 's5', title: 'Classify Customer Churn', description: 'Train and evaluate a churn model on the Telco dataset', difficulty: 'Intermediate', estimated_hours: 10, tags: ['ML', 'Python', 'Evaluation'], created_at: new Date().toISOString() },
  { id: 'p4', skill_id: 's3', title: 'Pitch Deck Challenge', description: 'Craft and record a 5-minute narrative pitch for a campus initiative', difficulty: 'Beginner', estimated_hours: 3, tags: ['Storytelling', 'Slides'], created_at: new Date().toISOString() },
  { id: 'p5', skill_id: 's6', title: 'Product Teardown', description: 'Teardown your favorite app and propose 3 measurable improvements', difficulty: 'Beginner', estimated_hours: 4, tags: ['Discovery', 'Metrics'], created_at: new Date().toISOString() },
  { id: 'p6', skill_id: null, title: 'Build a Habit Tracker', description: 'Ship an end-to-end habit tracker with streaks and reminders', difficulty: 'Beginner', estimated_hours: 6, tags: ['Fullstack', 'Mobile'], created_at: new Date().toISOString() },
];

const FALLBACK_LEADERBOARD: SkillLeaderboardEntry[] = [
  { user_id: 'u1', display_name: 'Aarav S.', avatar_url: null, avg_score: 91, attempts: 14 },
  { user_id: 'u2', display_name: 'Priya K.', avatar_url: null, avg_score: 87, attempts: 11 },
  { user_id: 'u3', display_name: 'Rohan M.', avatar_url: null, avg_score: 83, attempts: 19 },
  { user_id: 'u4', display_name: 'Ananya R.', avatar_url: null, avg_score: 79, attempts: 9 },
  { user_id: 'u5', display_name: 'You', avatar_url: null, avg_score: 74, attempts: 6 },
];

export const skillsApi = {
  listSkills: async (): Promise<SkillRecord[]> => {
    const { data, error } = await supabase.from('skills').select('*').order('name', { ascending: true });
    if (error) {
      if (isMissingTable(error)) return FALLBACK_SKILLS;
      throw error;
    }
    if (!data || data.length === 0) return FALLBACK_SKILLS;
    return data as SkillRecord[];
  },

  listAssessments: async (skillId?: string): Promise<SkillAssessment[]> => {
    const query = supabase.from('skill_assessments').select('*, skills:skill_id(name, category)').order('created_at', { ascending: false });
    const filtered = skillId ? query.eq('skill_id', skillId) : query;
    const { data, error } = await filtered;
    if (error) {
      if (isMissingTable(error)) {
        return skillId ? FALLBACK_ASSESSMENTS.filter((a) => a.skill_id === skillId) : FALLBACK_ASSESSMENTS;
      }
      throw error;
    }
    if (!data || data.length === 0) {
      return skillId ? FALLBACK_ASSESSMENTS.filter((a) => a.skill_id === skillId) : FALLBACK_ASSESSMENTS;
    }
    return data as unknown as SkillAssessment[];
  },

  getAssessment: async (id: string): Promise<SkillAssessment> => {
    const { data, error } = await supabase.from('skill_assessments').select('*, skills:skill_id(name, category)').eq('id', id).single();
    if (error) {
      if (isMissingTable(error)) {
        const found = FALLBACK_ASSESSMENTS.find((a) => a.id === id);
        if (found) return found;
        throw new Error('Assessment not found');
      }
      throw error;
    }
    return data as unknown as SkillAssessment;
  },

  submitAssessment: async (assessmentId: string, answers: Record<number, number>): Promise<SkillResult> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    let assessment: SkillAssessment | null = null;
    try {
      assessment = await skillsApi.getAssessment(assessmentId);
    } catch {
      assessment = FALLBACK_ASSESSMENTS.find((a) => a.id === assessmentId) ?? null;
    }
    if (!assessment) throw new Error('Assessment not found');

    const resultAnswers: SkillResultAnswer[] = assessment.questions.map((q, idx) => {
      const selected = answers[idx] ?? null;
      return { question: idx, selected, correct: q.correct, is_correct: selected === q.correct };
    });
    const correctCount = resultAnswers.filter((r) => r.is_correct).length;
    const total = resultAnswers.length;
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    const payload = {
      assessment_id: assessmentId,
      user_id: user.id,
      score,
      answers: resultAnswers,
      completed_at: new Date().toISOString(),
    };

    const { data, error } = await supabase.from('skill_results').upsert(payload, { onConflict: 'assessment_id,user_id' }).select().single();
    if (error) {
      if (isMissingTable(error)) {
        const local: SkillResult = {
          id: `r-${Date.now()}`,
          assessment_id: assessmentId,
          user_id: user.id,
          score,
          answers: resultAnswers,
          completed_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          skill_assessments: { title: assessment.title, skill_id: assessment.skill_id, level: assessment.level },
        };
        localResults.unshift(local);
        return local;
      }
      throw error;
    }
    return { ...(data as unknown as SkillResult), answers: resultAnswers, score };
  },

  getResults: async (userId: string): Promise<SkillResult[]> => {
    const { data, error } = await supabase
      .from('skill_results')
      .select('*, skill_assessments:assessment_id(title, skill_id, level)')
      .eq('user_id', userId)
      .order('completed_at', { ascending: false });
    if (error) {
      if (isMissingTable(error)) return localResults.filter((r) => r.user_id === userId);
      throw error;
    }
    if (!data || data.length === 0) return localResults.filter((r) => r.user_id === userId);
    return data as unknown as SkillResult[];
  },

  getResultById: async (id: string): Promise<SkillResult> => {
    const { data, error } = await supabase.from('skill_results').select('*, skill_assessments:assessment_id(title, skill_id, level)').eq('id', id).single();
    if (error) {
      if (isMissingTable(error)) {
        const found = localResults.find((r) => r.id === id);
        if (found) return found;
        throw new Error('Result not found');
      }
      throw error;
    }
    return data as unknown as SkillResult;
  },

  getLeaderboard: async (skillId?: string): Promise<SkillLeaderboardEntry[]> => {
    const q = supabase.from('skill_results').select('user_id, score, assessment_id, skill_assessments:assessment_id(skill_id), profiles:user_id(full_name, username, avatar_url)').not('score', 'is', null).limit(200);
    const { data, error } = await q;
    if (error) {
      if (isMissingTable(error)) return FALLBACK_LEADERBOARD;
      throw error;
    }
    if (!data || data.length === 0) return FALLBACK_LEADERBOARD;
    const rows = data as unknown as Array<{ user_id: string; score: number; assessment_id: string; skill_assessments: { skill_id: string | null } | null; profiles: { full_name: string | null; username: string | null; avatar_url: string | null } | null }>;
    const filtered = skillId ? rows.filter((r) => r.skill_assessments?.skill_id === skillId) : rows;
    if (filtered.length === 0) return FALLBACK_LEADERBOARD;
    const map = new Map<string, { total: number; count: number; name: string; avatar: string | null }>();
    for (const row of filtered) {
      const name = row.profiles?.full_name || row.profiles?.username || row.user_id.slice(0, 8);
      const entry = map.get(row.user_id) ?? { total: 0, count: 0, name, avatar: row.profiles?.avatar_url ?? null };
      entry.total += row.score;
      entry.count += 1;
      entry.name = name;
      map.set(row.user_id, entry);
    }
    const ranked: SkillLeaderboardEntry[] = Array.from(map.entries())
      .map(([user_id, v]) => ({ user_id, display_name: v.name, avatar_url: v.avatar, avg_score: Math.round(v.total / v.count), attempts: v.count }))
      .sort((a, b) => b.avg_score - a.avg_score)
      .slice(0, 20);
    return ranked.length > 0 ? ranked : FALLBACK_LEADERBOARD;
  },

  listProjects: async (skillId?: string): Promise<SkillProject[]> => {
    const q = supabase.from('skill_projects').select('*, skills:skill_id(name, category)').order('created_at', { ascending: false });
    const filtered = skillId ? q.eq('skill_id', skillId) : q;
    const { data, error } = await filtered;
    if (error) {
      if (isMissingTable(error)) return skillId ? FALLBACK_PROJECTS.filter((p) => p.skill_id === skillId || p.skill_id === null) : FALLBACK_PROJECTS;
      throw error;
    }
    if (!data || data.length === 0) return skillId ? FALLBACK_PROJECTS.filter((p) => p.skill_id === skillId || p.skill_id === null) : FALLBACK_PROJECTS;
    return data as unknown as SkillProject[];
  },
};
