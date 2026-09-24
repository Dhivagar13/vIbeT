# vIbeT

A college department platform: course content, quizzes, attendance, marks, announcements, discussions, and AI tutor chat for students, staff, and admins. Built with Expo React Native + TypeScript on the frontend and Supabase on the backend.

## Monorepo Layout

| Folder | Purpose |
| --- | --- |
| `mobile/` | Expo Router app (React Native + TypeScript) |
| `backend/` | FastAPI service, minimal scope |
| `supabase/` | Database migrations and edge functions |
| `opendesign/` | Design system and HTML mockups |
| `docs/` | Diagnostics and fix notes |

## Mobile App (`mobile/`)

Expo SDK 57 with expo-router file-based routing. Entry point is `expo-router/entry`; route groups and screens live under `mobile/app/`.

| Folder | Contents |
| --- | --- |
| `app/(auth)/` | Login and signup screens |
| `app/(tabs)/` | Main tab screens (home, learn, campus, notifications, profile, create) |
| `app/(tabs)/staff/` | Staff screens (quizzes, marks, grades, doubts, content, announcements) |
| `app/(tabs)/admin/` | Admin screens (users, departments, content, announcements) |
| `app/quiz/`, `app/discussions/`, `app/ai-tutor/` | Dynamic routes for quizzes, discussions, AI tutor chat |
| `app/profile/` | Profile view and edit |
| `app/item/` | Generic detail route |
| `components/` | 16 shared components (Avatar, Button, Card, GlassCard, LiquidGlassView, NeumorphicView, SkeletonLoader, etc.) |
| `stores/` | Zustand stores: `authStore`, `themeStore` |
| `hooks/` | Data hooks per domain (quiz, grades, staff, admin, discussion, attendance, mentoring, lab, placement, notifications, AI chat) |
| `lib/` | Supabase client (`supabase.ts`), API helpers (`api.ts`), shared types (`types.ts`) |

## Design System (`opendesign/`)

- `design-systems/vibet-product/` - tokens (`tokens/colors_and_type.css`), UI kit (`ui-kit-product/index.html`), brand docs
- `mockups/screen-mockups/` - 28 screen mockups (01-home through 37-grades-view)
- `mockups/tab-navigation-enhancements/` - 6 tab navigation variants (01-baseline-current through 06-morphing-adaptive)
- Preview: start the OpenDesign server and open `localhost:8289/opendesign`

## Commands

Run from `mobile/`:

| Command | Purpose |
| --- | --- |
| `npm start` | Start Expo dev server |
| `npm run android` | Run on Android |
| `npm run ios` | Run on iOS |
| `npm run web` | Run in web browser |
| `npx tsc --noEmit` | TypeScript verification (must stay clean) |

## Docs

| File | Purpose |
| --- | --- |
| `progress.md` | Current state of the project (canonical) |
| `future.md` | Roadmap and open gaps (canonical) |
| `AGENTS.md` | Session protocol for agent work in this repo |
| `PROJECT_STATUS.md`, `STATUS_COMPACT.md`, `IMPLEMENTATION_ROADMAP.md`, `MISSING_SCREENS.md`, `CODE_ONLY_SCREENS.md` | Historical records, kept for history, do not edit |
