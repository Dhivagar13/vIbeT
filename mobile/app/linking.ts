import * as Linking from 'expo-linking';

/**
 * Deep linking config for vIbeT.
 * Scheme is `vibet` (see app.json expo.scheme).
 * Expo Router handles file-based routing automatically - this config
 * documents the supported vibet:// URLs and provides helpers for
 * parsing and generating deep links.
 *
 * Supported vibet:// links:
 *  - vibet://quiz/:id
 *  - vibet://academic/notes/:id
 *  - vibet://academic/papers/:id
 *  - vibet://academic/assignments/:id
 *  - vibet://placement/drives/:id
 *  - vibet://placement/companies/:id
 *  - vibet://notifications/:id
 *  - vibet://item/:id
 *  - vibet://(tabs)/learn etc.
 */

export const VIBET_SCHEME = 'vibet';

export const linkingPrefixes = [Linking.createURL('/'), `${VIBET_SCHEME}://`];

export const linkingConfig = {
  prefixes: linkingPrefixes,
  config: {
    screens: {
      '(tabs)': {
        screens: {
          index: '',
          learn: 'learn',
          campus: 'campus',
          create: 'create',
          profile: 'profile',
          staff: 'staff',
          'ai-tutor': 'ai-tutor',
          admin: 'admin',
          discussions: 'discussions',
          notifications: 'notifications',
        },
      },
      'quiz/[id]': 'quiz/:id',
      'academic/notes/[id]': 'academic/notes/:id',
      'academic/papers/[id]': 'academic/papers/:id',
      'academic/assignments/[id]': 'academic/assignments/:id',
      'academic/subjects': 'academic/subjects',
      'placement/drives/[id]': 'placement/drives/:id',
      'placement/companies/[id]': 'placement/companies/:id',
      'placement/index': 'placement',
      'notifications/[id]': 'notifications/:id',
      'item/[id]': 'item/:id',
    },
  },
} as const;

/**
 * Generate a vibet:// deep link URL for a given path.
 * Example: createDeepLink('quiz/123') => 'vibet://quiz/123'
 */
export function createDeepLink(path: string): string {
  const clean = path.startsWith('/') ? path.slice(1) : path;
  return Linking.createURL(clean, { scheme: VIBET_SCHEME });
}

/**
 * Parse a vibet:// URL into segments for manual handling if needed.
 */
export function parseDeepLink(url: string): { path: string; params: Record<string, string> } | null {
  try {
    const parsed = Linking.parse(url);
    return {
      path: parsed.path ?? '',
      params: (parsed.queryParams as Record<string, string>) ?? {},
    };
  } catch {
    return null;
  }
}
