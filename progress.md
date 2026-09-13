# vIbeT - Progress (Canonical)

Last updated: 2026-09-13

> Canonical current-state doc. Future work lives in `future.md`. Session sync protocol lives in `AGENTS.md`.
> Historical docs (PROJECT_STATUS.md, STATUS_COMPACT.md, IMPLEMENTATION_ROADMAP.md, MISSING_SCREENS.md, CODE_ONLY_SCREENS.md) are kept for history and are not edited.

## Project

College department platform: Expo React Native app for students, faculty, and admins (notes, question papers, announcements, doubts, quizzes, skills, companies, AI tutor) with a live Supabase backend and a minimal FastAPI backend.

## Stack

| Layer | Technology |
|---|---|
| Mobile | Expo SDK ~57, React Native 0.86, TypeScript ~6, expo-router ~57, Zustand, react-native-reanimated ~4.5 |
| Backend | FastAPI (health + /api/stats, /api/announcements, /api/placement/drives with Supabase proxy or mock fallback; CORS + error handling) |
| Database | Supabase (Postgres + GoTrue + Storage + Realtime), live |
| Design | OpenDesign system at `opendesign/design-systems/vibet-product/` |

## What's Done

### Core app

| Item | Date |
|---|---|
| Initial repo commit | 2026-08-03 |
| Auth (signup/login/logout) via `mobile/stores/authStore.ts` (Zustand + Supabase) | committed 2026-08-09 |
| AI tutor chat, campus map, discussions, learn hub, glass UI system | committed 2026-08-09 |
| Primary palette shifted to violet-magenta (#E400C4) in `mobile/components/theme.ts` | committed 2026-08-09 |
| Learn sub-screens (quizzes, doubts), notifications screen with category filters | 2026-08-11 |
| All 32 route files under `mobile/app/` implemented (28 screens + 4 `_layout.tsx` navigators), no stubs | verified 2026-08-15 |
| Dead code removal (restructure Phase 2): deleted 3 dead routes (`learn/quizzes.tsx`, `learn/doubts.tsx`, `profile/index.tsx`) and 9 dead hook exports (useAvailableQuizzes, useIATSchedules, useAttendanceRecords, useCompanies, usePlacementApplications, useMentoringSessions, useAIModels, useLabAttendance, useMarkLabAttendance); learn quizzes/doubts content is rendered inline in `(tabs)/learn.tsx`; `useQuizAttempt` kept for Phase 4 wiring. Now 29 route files (25 screens + 4 `_layout.tsx`) | 2026-08-17 |
| API layer split (restructure Phase 3): `mobile/lib/api.ts` split into `mobile/lib/api/` with 16 domain files (admin, aiChat, attendance, discussion, doubts, grades, items, lab, mentoring, notifications, placement, profiles, quiz, staff, subjects, upload) + barrel `index.ts` (17 exports); callers migrated to the barrel; `npx tsc --noEmit` clean | 2026-08-17 |
| Domain API extraction (restructure Phase 4): new `mobile/lib/api/` modules `quiz.ts`, `doubts.ts`, `subjects.ts`, `notifications.ts`; canonical `quizApi.gradeAndSubmit` (returns `{ scorePct, correctCount, total, answers }`, stores percentage score + full answer records in `quiz_attempts`); all raw supabase usage migrated out of `mobile/app/` and `mobile/hooks/` (quiz, learn, staff content/grades/marks/index, create, notifications); `useSubjects` moved to `hooks/subjects.ts`; `Notification` type moved to `lib/types.ts`; staffApi doubt methods are thin aliases to doubtsApi; 42P01 graceful guards preserved in notificationsApi. Grep gate: supabase imported only by `stores/authStore.ts`, `lib/api/*.ts`, `lib/supabase.ts`; `npx tsc --noEmit` clean | 2026-08-17 |
| Screen decomposition (restructure Phase 5): `(tabs)/learn.tsx` (970 lines) and `(tabs)/campus.tsx` (845 lines) reduced to thin shells (87 and 98 lines) with section components under `mobile/components/features/learn/` (styles + 6 sections) and `mobile/components/features/campus/` (styles + 3 sections); latent-bug fixes applied after move verification: dead attendance stats card and `useAttendanceStats` removed (hook export deleted, zero callers), doubts FAB now passes isDark to neumorphicShadows, `primaryTint` token added to both palettes (light rgba(228,0,196,0.08), dark rgba(244,114,182,0.12)) and applied at the learn AI-tutor icon, quiz/[id] option tint, and campus mentor-row highlight; campus STATUS_COLORS converted from hardcoded hex to a theme-mapped function; `npx tsc --noEmit` clean after moves and after fixes | 2026-08-17 |
| Import hoist + cleanup (restructure Phase 6): imports hoisted to top-level, store selectors used consistently, `themeStore.isDark` removed in favor of the unified `useAppTheme`, vendored expo-router build internals import kept (public `@react-navigation/bottom-tabs` not installed; tracked in future.md) | 2026-08-17 |
| Restructure final review gate | PASS 12/12, `npx tsc --noEmit` clean | 2026-08-17 |
| Root README.md created | 2026-08-17 |
| Theme unification + import inversion (Phase 1): `ThemeProvider`/`useAppTheme` moved to `mobile/components/theme.tsx` (was `app/_layout.tsx`), all 33 consumers migrated off `_layout` imports, stack header colors now follow themeStore preference | 2026-08-17 |
| Quiz/learn/campus integration fixes: zero-question crash guard in `quiz/[id].tsx` (new `empty` screen state renders EmptyState with back action; timer never starts for empty quizzes), auto-submit effect ordering fixed (handleSubmit hoisted above the effect, deps now include it), results "Back to Quizzes" navigates to `/(tabs)/learn` instead of `router.back()`, `learn.tsx` writes the effectiveTab fallback back to activeTab so role changes cannot leave stale tab state, new `useCreateAIChat` hook in `hooks/aiChat.ts` (loading + error state, mutate-style action) now used by `LearnAITutorSection` (navigates into the new session after creation), unused `isDark` destructure removed in campus placement/attendance sections, `cancelled` added to the mentoring STATUS_COLORS map to match the `MentoringRequest['status']` union; `npx tsc --noEmit` clean | 2026-08-17 |
| Theme token completion: `withAlpha` helper and aurora gradient tokens (`auroraLight`/`auroraDark`) added to `components/theme.tsx`, dead theme exports removed, `OfflineBanner` and `components/ui.tsx` fully tokenized, all remaining hex-concat color sites replaced with theme tokens (13 total across app screens); `npx tsc --noEmit` clean | 2026-08-17 |
| API surface cleanup: 17 dead API methods removed from `lib/api/` domain modules, 12 dead types removed from `lib/types.ts`, `markBestAnswer` deleted (read-only staff badge preserved via `is_staff_answer` render in discussions detail); `npx tsc --noEmit` clean | 2026-08-17 |
| Typed catch sweep: all 29 `catch (e: any)` sites converted to untyped `catch (e)` with `e instanceof Error ? e.message : <fallback>` guards (quiz/doubts hook pattern) across hooks, app screens, and feature sections; zero `catch (...: any)` remain in `mobile/` | 2026-08-17 |
| Vendored expo-router imports centralized: new `mobile/lib/navigation.ts` re-exports `BottomTabBarProps` (type) and `BottomTabBarHeightCallbackContext` (value); `(tabs)/_layout.tsx` imports from `../../lib/navigation` (no public expo-router export exists and `@react-navigation/bottom-tabs` is not installed, so the deep import stays, pinned to expo-router ~57) | 2026-08-17 |
| Forgot-password flow: `app/(auth)/forgot-password.tsx` via `authStore.resetPassword` (Supabase `resetPasswordForEmail`), deep-link handling, success/error states | 2026-08-30 |
| Settings module (4 screens): `settings/index.tsx`, `settings/notification-preferences.tsx`, `settings/privacy.tsx`, `settings/about.tsx` with theme tokens (`withAlpha`, `spacing`), notification toggles, privacy toggles, about/version info; Explore section links to skills/career/analytics/leaderboard/onboarding | 2026-08-30 |
| Academic browser (5 screens): `academic/subjects.tsx`, `academic/notes.tsx`, `academic/notes/[id].tsx`, `academic/papers.tsx`, `academic/papers/[id].tsx` via `academic.ts` (`notesApi`, `papersApi`) + `subjects.ts`/`useSubjects`; download/share hooks, 42P01 fallbacks | 2026-08-30 |
| Assignments module (2 screens + migration): `academic/assignments.tsx`, `academic/assignments/[id].tsx` via `assignmentsApi`/`useAssignments` (list, get, submit, my submissions) + migration `00012_assignments.sql` (`assignments`, `assignment_submissions` tables, RLS) | 2026-08-30 |
| Timetable (1 screen + migration): `academic/timetable.tsx` via `timetableApi`/`useTimetable` (weekday-grouped, pull-to-refresh) + migration `00013_timetable.sql` (`timetable_entries` table, RLS) | 2026-08-30 |
| Placement full (6 screens): `placement/index.tsx` (dashboard), `placement/drives.tsx`, `placement/drives/[id].tsx`, `placement/companies.tsx`, `placement/companies/[id].tsx`, `placement/my-applications.tsx` via `placementApi`/`usePlacement` (list drives, drive detail, apply, my applications, companies) | 2026-08-30 |
| Admin/faculty detail modules: `admin/users/[id].tsx`, `admin/reports.tsx`, `staff/students.tsx`, `staff/students/[id].tsx`, `staff/reports.tsx` via `hooks/faculty.ts` (`useFacultyStudents`, `useFacultyStudentDetail`, `useFacultyReports`) + `adminApi`/`profilesApi`/`gradesApi` | 2026-08-30 |
| Remaining screens batch (notifications detail, onboarding, skills, career, analytics, leaderboard): `notifications/[id].tsx` fetches via `notificationsApi.getNotification` with mark-as-read on open, `onboarding/index.tsx` 3-slide flow persisting `vibet-has-onboarded` in AsyncStorage, `skills/index.tsx` via new `skillsApi`/`useSkills` with 42P01 fallback to static Technical/Soft Skills list, `career/index.tsx` tabbed Career Paths/Resume Builder/Interview Prep stub referencing mockup 33, `analytics/index.tsx` via `analyticsApi`/`useAnalytics` showing avg/best + recent attempts, `gamification/leaderboard.tsx` via `gamificationApi`/`useLeaderboard` ranked by quiz avg with fallback; Stack screens registered in `app/_layout.tsx` (6 entries), nav entry points added in `learn.tsx` and `settings/index.tsx`, notifications list now navigates to detail; `npx tsc --noEmit` clean | 2026-08-30 |
| Academic calendar (1 screen + migration): `academic/calendar.tsx` via `calendarApi`/`useAcademicEvents` (month grid, type filters, pull-to-refresh, 42P01 fallback to 8 STATIC_EVENTS) + migration `00014_calendar.sql` (`academic_events` table, RLS) | 2026-08-30 |
| Lab detail (1 screen): `academic/lab/[id].tsx` via `labApi`/`useLab` (session detail, attendance, experiments) registered in `app/_layout.tsx` | 2026-08-30 |
| Placement analytics (1 screen): `placement/analytics.tsx` via `usePlacementDrives`/`useMyApplications`/`useAnalytics` (stat cards, funnel, drives summary) registered in `app/_layout.tsx` | 2026-08-30 |
| Skill assessment full flow (6 screens + migration): `skills/assessments.tsx`, `skills/assessments/[id].tsx` (active flow: timer, question nav, submit), `skills/results.tsx`, `skills/results/[id].tsx`, `skills/learning-path.tsx`, `skills/projects.tsx` via `skillsApi`/`useSkills` (`useSkillAssessments`, `useSkillResults`, `useLearningPath`, `useSkillProjects`) + migration `00015_skills.sql` (`skills`, `skill_assessments`, `skill_results`, `skill_projects` tables, RLS) | 2026-08-30 |
| Faculty manage modules (2 screens): `staff/assignments.tsx` (faculty-assignments-manage) and `staff/notes.tsx` (faculty-notes-manage) via `assignmentsApi`/`notesApi` + `RequireRole faculty`, gated create/edit flows with subject filter | 2026-08-30 |
| Admin roles + settings (2 screens): `admin/roles.tsx` (role-permission matrix, user role update via `useUpdateUserRole`/`adminApi`) and `admin/settings.tsx` (app config, academic year, support) via `RequireRole admin` + `useDepartments`/`useAdminStats` | 2026-08-30 |
| Missing-screens final batch (6 screens): `academic/analytics.tsx` (GPA trend + performance snapshot + recent grades via `gradesApi`/`analyticsApi`/`assignmentsApi`/`attendanceApi`), `attendance/index.tsx` (dedicated attendance tracker with subject/status filters, progress, session list via `attendanceApi`/`useAttendanceSessions`), `gamification/achievements.tsx` (achievements grid via `achievementsApi`/`useAchievements` with rarity pills, category filters, points, 42P01 fallback to 12 STATIC_ACHIEVEMENTS), `skills/projects/[id].tsx` (project detail via `useSkillProjects`), `career/resume-templates.tsx` (4 resume templates with preview + selection) and `career/interview.tsx` (role-filtered Q&A with tips, difficulty pills, mock interview flow) + new `lib/api/achievements.ts` (42P01 fallback) and `hooks/achievements.ts`; Stack registered in `app/_layout.tsx` (6 entries 2026-08-30 total) | 2026-08-30 |
| Android build fix - 9 expo-router route collisions (file vs dir, e.g. academic/notes.tsx vs notes/[id]) moved to */index.tsx, empty (tabs)/learn/ removed, Stack names updated to */index, 55 Stack screens, pg removed, fix.js credential deleted, Gradle caches cleared, hook crash fixed, tsc+expo export clean, APK built (5.6MB), start-dev.bat port handling | 2026-08-31 |
| - Route collisions: 9 bare-file -> index moves (`academic/notes.tsx` -> `academic/notes/index.tsx`, `academic/papers.tsx` -> `academic/papers/index.tsx`, `academic/assignments.tsx` -> `academic/assignments/index.tsx`, `placement/drives.tsx` -> `placement/drives/index.tsx`, `placement/companies.tsx` -> `placement/companies/index.tsx`, `skills/assessments.tsx` -> `skills/assessments/index.tsx`, `skills/results.tsx` -> `skills/results/index.tsx`, `skills/projects.tsx` -> `skills/projects/index.tsx`, `staff/students.tsx` -> `staff/students/index.tsx`); empty `app/(tabs)/learn/` directory removed; all `app/_layout.tsx` Stack names updated to `*/index` form; added 50+ missing Stack.Screen entries (staff/students, staff/reports, staff/assignments, staff/notes, admin/reports, admin/users/[id], admin/roles, admin/settings etc) - total 55 Stack entries, `npx expo export --platform android` clean (1838 modules, 5.6MB bundle, exit 0) |  |
| - Dependency cleanup: `pg@^8.22.0` removed from `mobile/package.json` (was unused by app bundle, left from debug script) |  |
| - Credential leak: `mobile/fix.js` (hardcoded Supabase host `db.okvsknmibqasaveihulo.supabase.co` + postgres password) deleted from repo, backup moved to `C:\Users\DHIVAGAR\AppData\Local\Temp\opencode\fix.js.backup-2026-08-30`; verified not imported by app code (zero imports across `app/`, `components/`, `lib/`, `hooks/`); git history still contains credentials - requires `git filter-repo` or history rewrite + Supabase DB password rotation (P1) |  |
| - Gradle caches cleared: deleted `.gradle/caches/transforms` and `.gradle/caches/build-cache-1`; clean build results in BUILD SUCCESSFUL |  |
| - Hook crash fix: `(tabs)/_layout.tsx` `tabBar={MorphTabBar}` -> `tabBar={(props) => <MorphTabBar {...props} />}` (class reference caused React.createElement hook error) |  |
| - APK built: 5.6MB bundle, expo export clean, APK generated |  |
| - Dev script: `start-dev.bat` now auto-detects busy 8081 -> falls back to 8082/8083 |  |
| - Verification: `npx tsc --noEmit` clean (exit 0), `npx expo export --platform android` clean (exit 0), BUILD SUCCESSFUL |  |
| Soft Neumorphism and Glassmorphism UI Design System: primary palette shifted to violet-purple (#7C3AED) with soft pastel accents (lilac #C4B5FD, soft pink #F472B6, cyan #38BDF8, peach #FDBA74, soft blue #818CF8) over a soft white, ivory, and very light lavender base (#F8F7FC); subtle purple ambient lighting (auroraLight); large rounded corners (radius.xl 24px, radius.xxl 32px, radius.full); diffused soft depth shadows (shadowColor #7C3AED, blur 14-32px) and dual-layer neumorphic shadows; frosted glass layers (GlassCard, LiquidGlassView, MorphTabBar with BlurView); circular icon containers, pill buttons, pill search bar with clear action, and soft pastel pill badges; student dashboard overhaul in (tabs)/index.tsx; OpenDesign CSS tokens synchronized | 2026-09-04 |
| Button Design and Tab Bar Padding Overhaul: Button component in `mobile/components/ui.tsx` upgraded with tactile soft 3D raised styling, specular top highlight (borderTopColor), diffused ambient glow shadow (variantShadow), frosted ivory secondary variant, fullWidth support, iconPosition ('left' | 'right'), and vertical/horizontal text alignment (includeFontPadding: false); Tab screen padding clearance resolved across all tab screens ((tabs)/create.tsx, (tabs)/profile.tsx, (tabs)/notifications.tsx, (tabs)/index.tsx, (tabs)/campus.tsx, (tabs)/admin/index.tsx, (tabs)/staff/index.tsx) and learn feature sections with paddingBottom: 110-115; FAB position raised to bottom: 96 in learn styles to clear floating tab bar; Auth buttons (login, signup, forgot-password) and item detail buttons aligned with fullWidth and modern sizing; `npx tsc --noEmit` and `npx expo export --platform android` clean | 2026-09-05 |
| Learn Tab Full-Screen Architecture and Expandable Academic Hub: Resolved cramped viewport in `mobile/app/(tabs)/learn.tsx` where 15 browse cards previously consumed the top screen height; migrated all 15 academic and career tools into an expandable full-screen Academic Hub modal (`Modal`, `SearchBar`, category filters `all`/`academic`/`career`/`campus`, glass cards with themed circular icon containers); added header trigger button (`Resources 15`) and floating side edge tab button (`TOOLS >`) on the right edge; active tabs (Discussions, Quizzes, Doubts, Grades, AI Tutor, Lab) now receive 100% full-screen height with smooth scrolling and full tab bar clearance | 2026-09-05 |
| Button Navigation Animations and Liquid Glassmorphism Effects: Upgraded bottom tab navigation in `mobile/app/(tabs)/_layout.tsx` with Reanimated spring-press micro-interaction (`pressScale` `useSharedValue` with `withSpring` 0.91/1.0), focus pop transition, specular top border highlight (`borderTopColor`), diffused violet glow shadow (`shadowColor` #7C3AED, `shadowOpacity` 0.42, `shadowRadius` 10, `elevation` 4), internal specular pill sheen (`specularSheen`), and floating dock top specular highlight; Button component in `mobile/components/ui.tsx` upgraded with tactile spring-press micro-interaction (`useSharedValue` with `withSpring` 0.96/1.0), `variant="glass"` frosted semi-transparent surface, specular top highlight, and interior sheen; `SegmentedControl` and `Chip` upgraded with frosted glass tracks, specular highlights, and glowing active pills; Learn tab navigation buttons (Resources trigger, TOOLS floating side tab, tab pills, category pills) upgraded with specular highlights, frosted semi-transparent surfaces, and glowing shadows with zero emojis (vector icons `Ionicons` only); `tsc --noEmit` clean (exit 0) and `expo export android` clean (1839 modules, 5.6MB, exit 0) | 2026-09-06 |
| Screen Architecture Reorganization: Unified profile onto settings page itself in `mobile/app/(tabs)/profile.tsx` and `mobile/app/settings/index.tsx` (avatar, role badge, department, bio, edit profile button, appearance toggle, explore shortcuts, notification preferences, privacy, about, sign out confirmation); Removed quick actions and campus materials from Home (`mobile/app/(tabs)/index.tsx`); Moved campus study materials feed to Learn tab via `LearnMaterialsSection.tsx` with search and category filtering chips (Notes, Papers, Announcements); Moved entire Campus page (Attendance, Mentoring, Placement with pill switcher) to Home screen; Updated `mobile/app/(tabs)/_layout.tsx` ROLE_TABS to 5 student tabs (index, learn, create, notifications, profile) and set campus tab href to null; `npx tsc --noEmit` and `npx expo export --platform android` clean (exit 0) | 2026-09-06 |
| Staff and Create Screen Unification: Unified Staff management operations and Create material workflow onto the same screen in `mobile/app/(tabs)/staff/index.tsx` and `mobile/app/(tabs)/create.tsx`; Extracted `mobile/components/features/staff/` (`StaffDashboardSection.tsx`, `StaffCreateSection.tsx`, `styles.ts`); Upgraded `SegmentedControl.tsx` with option object and Ionicons support; Staff dashboard features greeting, live stats (announcements, notes, pending doubts), quick-create hero trigger, and 10 faculty operations; Create section provides note/paper/announcement publishing with subject chips, and shortcuts to create assignments and quizzes; Updated `ROLE_TABS` in `mobile/app/(tabs)/_layout.tsx` to 6 faculty tabs (index, learn, staff, ai-tutor, notifications, profile) and 8 admin tabs, hiding separate create tab for faculty/admin (href: null) while preserving 5-tab dock for students; Updated staff stack index header title to 'Staff & Create'; `npx tsc --noEmit` and `npx expo export --platform android` clean (1844 modules, 5.6MB, exit 0) | 2026-09-06 |
| UI polish batch (13 screens): assignments (3 screens), timetable, placement (2), skills, career, settings (2), academic browser (2) - GlassCard, SectionHeader, Badge, EmptyState, SkeletonLoader, withAlpha, typography/spacing/radius tokens, reanimated stagger - `npx tsc --noEmit` clean | 2026-08-31 |
| Backend expansion beyond /health: `backend/app/main.py` now mounts `backend/app/api/routes.py` (`/api/stats`, `/api/announcements`, `/api/placement/drives`), Supabase proxy when `SUPABASE_SERVICE_ROLE_KEY` is set else deterministic mock, CORS via `CORS_ORIGINS` env, global exception handler, `backend/README.md` documents endpoints and keeps mobile direct-Supabase as primary; badges in `mobile/app/(tabs)/_layout.tsx` verified live (admin `useAdminPendingCount`/profiles pending, staff `usePendingDoubtsCount`/doubts resolved=false, notifications `useUnreadCount`/notifications is_read=false, polled 30s); `backend/requirements.txt` pinned with httpx, `python -m py_compile` clean | 2026-09-11 |
| Navigation + theme verification: deep linking (`vibet` scheme + `app/linking.ts` + DeepLinkHandler pushes quiz/notes/drives), typed routing (`typedRoutes` true + `lib/routing.ts` hrefs builders), theme toggle (provider resolves preference/system; TopBar + `(tabs)/profile` toggles; initFromStorage in RootLayout); future.md 2C/Phase3/badge rows marked done with follow-ups (`as never` cleanup, on-device link QA in manual smoke) | 2026-09-13 |

### Structure (verified on disk, 2026-09-11)

| Area | Count | Location |
|---|---|---|
| Screens/routes | 78 .tsx files (74 screens + 4 `_layout.tsx`) | `mobile/app/` |
| Components | 37 (25 shared + 12 feature sections) | `mobile/components/` (+ `mobile/components/features/`) |
| Stores (authStore, themeStore) | 2 | `mobile/stores/` |
| Hooks | 23 files, 66 exported hooks (academic, achievements, admin, aiChat, analytics, assignments, attendance, calendar, discussion, doubts, faculty, gamification, grades, lab, mentoring, notifications, placement, quiz, skills, staff, subjects, timetable, useAdminPendingCount), all live, zero dead | `mobile/hooks/` |
| Lib (api/, supabase, types, navigation) | 4 | `mobile/lib/` - `api/` has 24 domain files + barrel `index.ts` (25 files) + `supabase.ts`, `types.ts`, `navigation.ts` |
| Supabase migrations | 17 (16 numbered + `seed.sql`) | `supabase/migrations/` |

### Staff and admin modules

Both are implemented in code: staff (dashboard, quizzes, marks, grades, doubts, content, announcements) and admin (dashboard, users, departments, content, announcements), gated by `RequireRole` and role-mapped tabs.

### Design work

| Item | Detail | Date |
|---|---|---|
| Design system extracted | `opendesign/design-systems/vibet-product/`: SKILL.md, tokens/colors_and_type.css, brand/ docs, logo assets, 17-component UI kit (ui-kit-product/) | 2026-08-09 |
| Screen mockups | 37 files at `opendesign/mockups/screen-mockups/` (01-37 all present) | 2026-09-11 - 25-33 added |
| Tab navigation explorations | 6 mockups at `opendesign/mockups/tab-navigation-enhancements/` (01 baseline, 02 floating pill, 03 segmented glass, 04 expandable sheet, 05 radial FAB, 06 morphing adaptive) | 2026-08-10 |
| Preview server | `localhost:8289/opendesign` | active |
| Role-morphing tab bar ported | `mobile/app/(tabs)/_layout.tsx`: student 5, faculty 6, admin 8 defs (corrected 2026-09-13; ai-tutor/discussions index missing so faculty/admin bars drop them, see future.md); reanimated shared values, EASE_GEOMETRY/EASE_POP easing; review fixes applied (stabilized shared values, hidden-tab focus guard, bar height reporting via BottomTabBarHeightCallbackContext) | 2026-08-15 |
| Manifest rebuilt | `opendesign/manifest.json` regenerated by full scan of `opendesign/`; now includes tab-navigation-enhancements (6 files) and screen-mockups (37 files) | 2026-09-11 |

### Verification status

- `npx tsc --noEmit` in `mobile/` is clean (verified 2026-08-31) - BUILD SUCCESSFUL, expo export clean.
- Zero TODO/FIXME markers in `mobile/` code.

## Missing Screens

### Status: COMPLETE (P1/P2) - 0 remaining (verified 2026-08-30)

All P1 and P2 screens from MISSING_SCREENS.md, CODE_ONLY_SCREENS.md and roadmap Phases 4-7 are now implemented and registered in `app/_layout.tsx`. P3 stretch items are deferred (see below) and do not block the missing-screens milestone.

Completed and moved to done 2026-08-30 (cumulative): forgot-password, onboarding, settings, notification-preferences, privacy, about, subjects, notes, notes/[id], papers, papers/[id], timetable, assignments, assignments/[id], placement dashboard (`placement/index`), placement drives, drive detail, apply (via drive detail), my applications, companies, company detail, notification detail, notification settings (via notification-preferences), skills (overview stub), career paths / job roles / resume builder / interview prep (tabbed stub), quiz analytics, leaderboard, admin-user-detail (`admin/users/[id]`), admin-reports, faculty-students, faculty-student-detail, faculty-reports (faculty-marks-entry maps to `staff/marks.tsx`, faculty-doubts-manage to `staff/doubts.tsx`), academic-calendar (`academic/calendar.tsx` + `00014_calendar.sql`), lab submissions detail (`academic/lab/[id].tsx`), placement analytics (`placement/analytics.tsx`), skill assessment active flow (`skills/assessments/[id].tsx` + `skills/assessments.tsx`), assessment results detailed (`skills/results.tsx` + `skills/results/[id].tsx`), learning paths (`skills/learning-path.tsx`), projects (`skills/projects.tsx`) + `00015_skills.sql`, faculty-assignments-manage (`staff/assignments.tsx`), faculty-notes-manage (`staff/notes.tsx`), admin-roles (`admin/roles.tsx`), admin-settings (`admin/settings.tsx`), academic analytics (`academic/analytics.tsx`), attendance tracker (`attendance/index.tsx`), achievements (`gamification/achievements.tsx` via `achievementsApi`/`useAchievements`), skill project detail (`skills/projects/[id].tsx`), resume templates deep (`career/resume-templates.tsx`), interview prep deep (`career/interview.tsx`).

### P3 deferred (nice-to-have, not blocking)

| Area | Deferred | Note |
|---|---|---|
| Analytics | placement analytics deep drill | `placement/analytics.tsx` ships as summary (funnel + drives); filterable cohort/CTC drill remains P3 |
| Gamification | streaks/points dedicated breakdown | Covered in aggregate inside `gamification/achievements.tsx` (points total, streak category, rarity); separate streak/points dashboards remain P3 |

Notes: staff quizzes/marks/grades/doubts/content/announcements and admin users/departments/content/announcements exist in code. All referenced routes exist on disk and are registered in `app/_layout.tsx`. All 37 screen mockups are now present on disk (01-37) - gap from Known Issues #4 resolved 2026-09-11.

### Mockups absent from disk

Resolved 2026-09-11 - 0 missing. All 37 mockups present (01-37). Previously missing 25-33 (placement-dashboard, placement-drives, placement-drive-detail, skill-profile, skill-assessment, assessment-active, assessment-results, learning-path, resume-builder) have been added.

Additional code-only screens lacking dedicated mockups (per CODE_ONLY_SCREENS.md): create tab, profile/edit, item/[id], all 7 staff screens, all 5 admin screens - these reuse existing mockup patterns and are tracked as P3.

## Known Issues

| # | Issue | Detail |
|---|---|---|
| ~~1~~ | ~~Duplicate profile screens~~ | ~~`app/(tabs)/profile.tsx` (full-featured, used by tab) and `app/profile/index.tsx` (44-line) both existed; zero references to the `/profile` route anywhere in mobile/ (only `/profile/edit` used). Resolved 2026-08-17: `app/profile/index.tsx` deleted (restructure Phase 2); `(tabs)/profile.tsx` + `profile/edit.tsx` remain~~ |
| ~~2~~ | ~~quiz/[id] registered twice~~ | ~~Fixed 2026-08-15: removed duplicate `<Stack.Screen name="quiz/[id]" options={{ title: 'Quiz' }} />` from `app/_layout.tsx`; kept `headerShown: false` entry (quiz screen renders its own in-screen header)~~ |
| ~~3~~ | ~~Staff routes without (tabs) prefix~~ | ~~Fixed 2026-08-15: `app/(tabs)/staff/index.tsx` quickActions now use `/(tabs)/staff/marks` and `/(tabs)/staff/grades`~~ |
| ~~4~~ | ~~Docs drift~~ | ~~Roadmap/MISSING_SCREENS claim 37 mockups; disk has 28 (25-33 absent)~~ - Resolved 2026-09-11: all 37 mockups present (01-37), 25-33 added; manifest rebuilt; progress.md/future.md synced |
| ~~5~~ | ~~No lint script~~ | ~~`mobile/package.json` scripts are start/android/ios/web only~~ - Resolved 2026-09-11: `lint` and `lint:fix` (eslint) now present in `mobile/package.json` |
| ~~6~~ | ~~Tab bar overlap~~ | ~~Resolved 2026-09-05: Added paddingBottom: 110-115 across all tab screens ((tabs)/create, profile, notifications, index, campus, admin/index, staff/index, and learn feature sections) and raised FAB bottom to 96, ensuring no controls or content are obstructed by the floating tab bar~~ |
| 7 | Supabase DB credential leak (P1) | `mobile/fix.js` contained hardcoded host `db.okvsknmibqasaveihulo.supabase.co` + postgres password; file removed from working tree 2026-08-30 (backup at `C:\Users\DHIVAGAR\AppData\Local\Temp\opencode\fix.js.backup-2026-08-30`, git rm staged). **Action required**: rotate Supabase DB password in dashboard, purge git history (`git filter-repo` or BFG) before pushing, add `fix.js` to `.gitignore` pattern - still P1 pending rotation |
| 9 | Uncommitted backlog (P1) | Full restructure + 49 screens + migrations 00012-00016 sit uncommitted on `feat/ai-chat-and-glass-ui`; git log has 3 old commits only. Commit via orchestrator before any reset/stash. Verified 2026-09-13 |
| 10 | ai-tutor/discussions tab index missing (P1) | `(tabs)/ai-tutor/` and `(tabs)/discussions/` contain only `[id].tsx`; ROLE_TABS lists them for faculty/admin so the bar silently drops them. Add index screens or remove from ROLE_TABS. Verified 2026-09-13 |
| ~~8~~ | ~~Android build blocker (expo-router route collisions)~~ | ~~Resolved 2026-08-31: 9 file-vs-dir collisions (e.g. academic/notes.tsx vs notes/[id]) moved to */index.tsx, empty app/(tabs)/learn/ removed, Stack names updated to */index, 55 Stack screens, Gradle caches cleared (transforms + build-cache-1), hook crash tabBar={MorphTabBar} -> (props)=><MorphTabBar> in (tabs)/_layout.tsx, npx tsc clean, expo export clean, BUILD SUCCESSFUL, APK built (5.6MB), start-dev.bat now auto-detects busy 8081 -> 8082/8083~~ |

## Verification (2026-09-11)

- `npx tsc --noEmit` in `mobile/` clean (exit 0, skipLibCheck true via expo) - re-verified after Button overhaul and tab padding updates.
- `npx expo export --platform android` clean (exit 0, 1839 modules, 5.6MB hbc bundle, 46 assets) - bundle verified.
- Button design: tactile soft 3D raised styling, specular top highlight, diffused ambient glow shadow, frosted ivory secondary variant, fullWidth support, iconPosition ('left' | 'right'), and vertical/horizontal text alignment (includeFontPadding: false).
- Tab screen padding: paddingBottom: 110-115 across all tab screens ((tabs)/create.tsx, (tabs)/profile.tsx, (tabs)/notifications.tsx, (tabs)/index.tsx, (tabs)/campus.tsx, (tabs)/admin/index.tsx, (tabs)/staff/index.tsx) and learn feature sections; FAB position raised to bottom: 96.
- Button alignment: form buttons (login, signup, forgot-password) and item detail buttons aligned with fullWidth and modern sizing.
- Gradle caches cleared: `.gradle/caches/transforms` and `.gradle/caches/build-cache-1` deleted; clean build BUILD SUCCESSFUL.
- Hook crash fix: `(tabs)/_layout.tsx` `tabBar={MorphTabBar}` -> `tabBar={(props) => <MorphTabBar {...props} />}` resolved React.createElement hook error.
- `pg` dependency removed from `mobile/package.json`; no `pg` imports remain in app bundle.
- `mobile/fix.js` credential leak removed from working tree (git rm staged); backup at `C:\Users\DHIVAGAR\AppData\Local\Temp\opencode\fix.js.backup-2026-08-30`; git history still contains credentials - rotation required (P1 pending).
- APK built: 5.6MB bundle, BUILD SUCCESSFUL, expo export clean.
- `start-dev.bat` now auto-detects busy 8081 -> falls back to 8082/8083.
- Routes: 78 .tsx files in `mobile/app/` (74 screens + 4 `_layout.tsx`); hooks 23 files (66 exports) in `mobile/hooks/`; lib/api 25 files (24 domain + barrel) in `mobile/lib/api/`; migrations 17 files (16 numbered + seed) in `supabase/migrations/`; components 37 files (25 shared + 12 feature sections) - re-verified 2026-09-11; screen-mockups 37 files (01-37), tab-navigation 6 files
- Stack: 55 Stack.Screen entries in `app/_layout.tsx` (all `*/index` routes use index form; empty `app/(tabs)/learn/` dir removed).
- UI polish 2026-08-31: 13 screens (assignments 3, timetable, placement 2, skills, career, settings 2, academic browser 2) aligned to design system - GlassCard, SectionHeader, Badge, EmptyState, SkeletonLoader, withAlpha, typography/spacing/radius tokens, reanimated stagger - `npx tsc --noEmit` clean.
- Grep gate: zero `supabase` imports in `mobile/app/` and `mobile/hooks/` (only `stores/authStore.ts`, `lib/api/*.ts`, `lib/supabase.ts`); zero hex-concat color patterns in `mobile/`; only `app/settings/privacy.tsx` mentions Supabase in copy text; zero `fix.js` imports.
- Missing-screens gate: P1/P2 COMPLETE (0 remaining); 6 screens added this batch: `academic/analytics.tsx`, `attendance/index.tsx`, `gamification/achievements.tsx`, `skills/projects/[id].tsx`, `career/resume-templates.tsx`, `career/interview.tsx`; all registered in `app/_layout.tsx`.
- Disk re-verification 2026-09-13: 78 .tsx in `mobile/app/` (74 screens + 4 `_layout`), zero TODO/FIXME, zero supabase imports in `app/` and `hooks/`, 55 Stack.Screen entries, backend venv python 3.11.9, manifest generated 2026-09-11T10:56:41Z listing 37+6.

```powershell
# from mobile/
npx tsc --noEmit        # exit 0
npx expo export --platform android  # exit 0, 1839 modules
npx eslint .            # exit 0 - lint script present (eslint)
```