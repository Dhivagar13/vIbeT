/**
 * Type-safe routing helpers for vIbeT.
 *
 * Expo Router with `experiments.typedRoutes: true` (app.json) already
 * provides compile-time checking for <Link href=""> values via the
 * generated .expo/types/routes.d.ts. This module centralizes builders
 * for key deep-linkable routes so callers get autocomplete and avoid
 * mistyping paths.
 *
 * Usage:
 *  import { hrefs } from '@/lib/routing';
 *  <Link href={hrefs.quiz('123')}>Go</Link>
 *  router.push(hrefs.note('abc'));
 */

// Use Href (without string generic) so tsc accepts dynamic ids via template literals.
// When typedRoutes is on, `as Href` still goes through route validation for
// literal paths, but dynamic segments need a cast - that's intentional.
import type { Href } from 'expo-router';

export const hrefs = {
  // tabs
  home: () => '/(tabs)' as Href,
  learn: () => '/(tabs)/learn' as Href,
  staff: () => '/(tabs)/staff' as Href,
  admin: () => '/(tabs)/admin' as Href,
  notifications: () => '/(tabs)/notifications' as Href,
  notificationsTab: () => '/(tabs)/notifications' as Href,
  profileTab: () => '/(tabs)/profile' as Href,

  // auth + onboarding
  authLogin: () => '/(auth)/login' as Href,
  onboarding: () => '/onboarding' as Href,

  // settings
  notificationPreferences: () => '/settings/notification-preferences' as Href,
  privacy: () => '/settings/privacy' as Href,
  about: () => '/settings/about' as Href,

  // skills
  skills: () => '/skills' as Href,
  assessments: () => '/skills/assessments' as Href,
  assessmentDetail: (id: string) => `/skills/assessments/${id}` as Href,
  assessmentsForSkill: (skillId: string) => `/skills/assessments?skillId=${skillId}` as Href,
  results: () => '/skills/results' as Href,
  resultDetail: (id: string) => `/skills/results/${id}` as Href,
  learningPath: () => '/skills/learning-path' as Href,
  projects: () => '/skills/projects' as Href,
  projectDetail: (id: string) => `/skills/projects/${id}` as Href,
  projectsForSkill: (skillId: string) => `/skills/projects?skillId=${skillId}` as Href,

  // career + analytics + gamification + attendance
  career: () => '/career' as Href,
  resumeTemplates: () => '/career/resume-templates' as Href,
  interview: () => '/career/interview' as Href,
  analytics: () => '/analytics' as Href,
  leaderboard: () => '/gamification/leaderboard' as Href,
  achievements: () => '/gamification/achievements' as Href,
  attendance: () => '/attendance' as Href,

  // admin + staff detail
  adminRoles: () => '/admin/roles' as Href,
  adminSettings: () => '/admin/settings' as Href,
  adminUser: (id: string) => `/admin/users/${id}` as Href,
  staffStudent: (id: string) => `/staff/students/${id}` as Href,

  // deep-linkable routes (dynamic ids - cast to Href to keep tsc happy while retaining typedRoutes for literals)
  quiz: (id: string) => `/quiz/${id}` as Href,
  note: (id: string) => `/academic/notes/${id}` as Href,
  notesFiltered: (subjectId: string, subjectName: string) =>
    ({ pathname: '/academic/notes', params: { subjectId, subjectName } }) as Href,
  paper: (id: string) => `/academic/papers/${id}` as Href,
  assignment: (id: string) => `/academic/assignments/${id}` as Href,
  lab: (id: string) => `/academic/lab/${id}` as Href,
  drive: (id: string) => `/placement/drives/${id}` as Href,
  company: (id: string) => `/placement/companies/${id}` as Href,
  notification: (id: string) => `/notifications/${id}` as Href,
  item: (id: string) => `/item/${id}` as Href,

  // vibet:// deep links (for sharing / push notifications / external intents)
  vibetQuiz: (id: string) => `vibet://quiz/${id}`,
  vibetNote: (id: string) => `vibet://academic/notes/${id}`,
  vibetDrive: (id: string) => `vibet://placement/drives/${id}`,
} as const;

/**
 * Type guard for href strings.
 */
export function isTypedHref(value: unknown): value is Href {
  return typeof value === 'string' && (value as string).startsWith('/');
}
