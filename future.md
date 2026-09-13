# vIbeT - Future Work (Roadmap / Todo)

Last updated: 2026-09-13

> Forward-looking todo pulled from IMPLEMENTATION_ROADMAP.md (Phases 2-8) plus recent design follow-ups.
> Priorities: P1 (do next), P2 (planned), P3 (later / nice-to-have). Status: pending / in-progress / done.
> Source of truth for what is actually done is `progress.md`. Update both files when items land.

## Phase 2 - Foundation

### 2A - Design token migration (DONE)

| Item | Priority | Status |
|---|---|---|
| Token extraction to TS + light/dark support | P1 | done (2026-08-09) - `mobile/components/theme.ts` + `mobile/stores/themeStore.ts` exist; verify every component consumes tokens, no hard-coded values |

### 2B - Component library expansion

| Item | Priority | Status |
|---|---|---|
| Modal / BottomSheet | P1 | done (2026-09-04) - `BottomSheet.tsx` created with backdrop, drag handle, and theme tokens |
| Tabs (segmented control) | P1 | done - `SegmentedControl.tsx` exists; align with UI kit |
| ProgressBar / CircularProgress | P2 | done (2026-09-04) - `ProgressBar.tsx` (reanimated fill + gradient) and `CircularProgress.tsx` created |
| Calendar / DatePicker | P2 | done (2026-09-11) - `mobile/components/Calendar.tsx` exists |
| Table / DataTable | P2 | done (2026-09-11) - `mobile/components/DataTable.tsx` exists |
| Charts (line, bar, radar, pie) | P2 | done (2026-09-11) - `mobile/components/Charts.tsx` exists |
| EmptyState variants | P1 | done - `EmptyState.tsx` exists; audit variants - re-verified 2026-08-31 polished (assignments, timetable, placement etc) use EmptyState consistently |
| LoadingState variants | P2 | done (2026-08-31) - `SkeletonLoader.tsx` used across polished screens (assignments 3, timetable, placement 2, skills, career, settings 2, academic browser 2) with shimmer + theme tokens |
| ErrorState component | P2 | done (2026-09-04) - `ErrorState.tsx` created with retry action, icon, and theme tokens |

### 2C - Navigation architecture

| Item | Priority | Status |
|---|---|---|
| Finalize tab structure per role | P1 | in-progress - morphing tab bar ported (2026-08-15); verified 2026-09-13: ROLE_TABS student 5 / faculty 6 / admin 8 defs; ai-tutor + discussions have no index.tsx so faculty/admin bars silently drop them (new P1 row below) |
| Proper deep linking | P2 | done (2026-09-13) - scheme vibet + app/linking.ts prefixes/config + DeepLinkHandler in app/_layout.tsx pushes quiz/notes/drives; cold-start relies on expo-router; on-device link QA stays in manual smoke |
| Breadcrumb / back navigation patterns | P3 | pending |
| Type-safe routing types | P2 | done (2026-09-13) - typedRoutes true + lib/routing.ts hrefs builders (30+); router pushes migrated 2026-09-13 (commit bca168b), 1 dynamic deep-link cast remains; follow-up P2 done 2026-09-13 (commit ed6fb5e): 24 style-prop casts removed as cargo-cult (Card already takes StyleProp, tsc clean), achievements icon uses precise keyof cast; 2 remain (dynamic deep-link push, roles indexOf quirk); note: .expo/types/router.d.ts verified correct 2026-09-13 but timestamp stays 2026-09-06 (export does not refresh it; next dev-server start will) |

### 2D - Mock data layer

| Item | Priority | Status |
|---|---|---|
| `data/` dir with typed mock data | P2 | done (2026-09-11) - `mobile/data/mockData.ts` exists |
| `services/` dir with service interfaces; screens use services, not direct Supabase calls | P2 | done (2026-09-11) - `mobile/services/mockService.ts` exists (facade over lib/api with offline fallback) |
| Mock implementations for offline dev | P2 | done (2026-09-11) - `mockData.ts` + `mockService.ts` provide deterministic fallback (mirrors 42P01 guards) |

## Phase 3 - Core Layout

| Item | Priority | Status |
|---|---|---|
| Responsive layout system (375 / 768 / 1024 / 1440) | P2 | done (2026-09-11) - `mobile/components/Responsive.tsx` exists |
| Tablet/desktop sidebar navigation | P3 | pending |
| Top bar with search, notifications, profile | P2 | done (2026-09-11) - `mobile/components/TopBar.tsx` exists |
| Theme toggle (light/dark) wired to themeStore | P2 | done (2026-09-13) - ThemeProvider resolves preference/system with initFromStorage in RootLayout; toggles in TopBar (tablet/desktop) and (tabs)/profile (mobile) |

## Phase 4-7 - Feature Screens (in priority order)

| Item | Priority | Status |
|---|---|---|
| Forgot password flow | P1 | done (2026-08-30) - (auth)/forgot-password via authStore.resetPassword, Supabase resetPasswordForEmail |
| Settings screen | P1 | done (2026-08-30) - settings/index, notification-preferences, privacy, about exist; Explore section links to skills/career/analytics/leaderboard/onboarding |
| Onboarding flow | P2 | done (2026-08-30) - onboarding/index 3-slide flow with AsyncStorage vibet-has-onboarded |
| Timetable view | P2 | done (2026-08-30) - academic/timetable via timetableApi/useTimetable + migration 00013_timetable.sql |
| Academic calendar | P1 | done (2026-08-30) - academic/calendar via calendarApi/useAcademicEvents + migration 00014_calendar.sql (academic_events, RLS, 42P01 fallback) |
| Lab submissions detail | P2 | done (2026-08-30) - academic/lab/[id] via labApi/useLab |
| Placement analytics | P2 | done (2026-08-30) - placement/analytics via usePlacementDrives/useMyApplications/useAnalytics |
| Attendance tracker | P2 | done (2026-08-30) - attendance/index via attendanceApi/useAttendanceSessions with subject/status filters, progress overview, session list |
| Assignments with submission | P2 | done (2026-08-30) - academic/assignments + assignments/[id] via assignmentsApi/useAssignments + migration 00012_assignments.sql |
| Placement drives (list, detail, apply, my applications) | P2 | done (2026-08-30) - placement/index, drives, drives/[id], companies, companies/[id], my-applications via placementApi/usePlacement |
| Skill assessments (flow + results) | P2 | done (2026-08-30) - skills/assessments + assessments/[id] (active flow), skills/results + results/[id] (detailed), skills/index overview via skillsApi/useSkills + migration 00015_skills.sql |
| Learning paths | P2 | done (2026-08-30) - skills/learning-path via skillsApi/useLearningPath |
| Skill projects | P2 | done (2026-08-30) - skills/projects via skillsApi/useSkillProjects + skills/projects/[id] detail via useSkillProjects |
| Resume builder | P2 | done (2026-08-30) - career/resume-templates deep (4 templates: modern/classic/creative/minimal with preview + selection) + stub inside career/index |
| Career paths + job roles | P2 | done (2026-08-30) - career/index with Career Paths/Resume Builder/Interview Prep tabs + career/interview deep (role-filtered Q&A, tips, difficulty pills, mock interview flow) |
| Quiz analytics | P2 | done (2026-08-30) - analytics/index via analyticsApi/useAnalytics (avg/best/recent attempts) |
| Academic analytics | P2 | done (2026-08-30) - academic/analytics via gradesApi/analyticsApi/assignmentsApi/attendanceApi (GPA trend, performance snapshot, recent grades) |
| Gamification (leaderboard, achievements, streaks, points) | P3 | done (2026-08-30) - leaderboard (gamification/leaderboard via gamificationApi/useLeaderboard) + achievements (gamification/achievements via achievementsApi/useAchievements, 12 STATIC, rarity/category filters, points, 42P01 fallback); streaks/points aggregated inside achievements, dedicated dashboards deferred to P3 |
| Faculty module completion (students, marks entry, reports, notes/assignments manage) | P2 | done (2026-08-30) - staff/students, staff/students/[id], staff/reports via hooks/faculty.ts; marks entry = staff/marks.tsx, doubts manage = staff/doubts.tsx; staff/assignments (faculty-assignments-manage) + staff/notes (faculty-notes-manage) via assignmentsApi/notesApi + RequireRole faculty |
| Admin module completion (user detail, roles, reports, settings) | P2 | done (2026-08-30) - admin/users/[id] + admin/reports via adminApi; admin/roles (role matrix + useUpdateUserRole) + admin/settings (app config, academic year) via RequireRole admin |
| Notification enhancements (detail, settings, preferences) | P3 | done (2026-08-30) - notifications/[id] with getNotification + mark-as-read, settings/notification-preferences exists |

## Phase 8 - Validation

| Item | Priority | Status |
|---|---|---|
| Compare every screen against its mockup; fix color/type/spacing mismatches | P2 | in-progress (2026-08-31) - UI polish batch done: 13 screens (assignments 3, timetable, placement 2, skills, career, settings 2, academic browser 2) now match vibet-product tokens (GlassCard, SectionHeader, Badge, EmptyState, SkeletonLoader, withAlpha, typography/spacing/radius, reanimated stagger); remaining screens still pending visual audit; mockup gap resolved 2026-09-11: 37/37 present |
| Test navigation flows, form submissions, error/loading/empty states, offline behavior | P2 | in-progress (2026-08-30) - npx tsc clean (exit 0), expo export android clean (1838 modules, 5.6MB, exit 0), all 55 Stack screens registered, offline banner + 42P01 fallbacks present; manual flow smoke pending |
| Remove unused code and dependencies | P2 | done (2026-08-30) - 6-phase architecture restructure complete; Phase 2 removed 3 dead routes and 9 dead hooks; Phase 5 removed dead `useAttendanceStats`; final review gate PASS 12/12, zero dead hook exports; later cleanup (17 dead API methods, 12 dead types, 29 typed catches, theme tokens, navigation.ts centralization) + Android build fix cleanup (pg@^8.22.0 removed, mobile/fix.js deleted, 9 route index moves) |
| Android build fix (route collisions + credential cleanup + Gradle + hook crash) | P1 | done (2026-08-31) - 9 bare-file -> index moves (academic/notes.tsx vs notes/[id] etc) to */index.tsx, empty app/(tabs)/learn/ removed, Stack names updated to */index, 55 Stack screens, pg removed, fix.js credential deleted (backup at C:\Users\DHIVAGAR\AppData\Local\Temp\opencode\fix.js.backup-2026-08-30, history still needs purge + rotation P1), Gradle caches cleared (transforms + build-cache-1), hook crash tabBar={MorphTabBar} -> (props)=><MorphTabBar> in (tabs)/_layout.tsx, tsc + expo export clean, BUILD SUCCESSFUL, APK built (5.6MB), start-dev.bat now auto-detects busy 8081 -> 8082/8083 |
| Manual smoke test (human step): dark toggle, tab bar morph per role, quiz flow, learn sections, campus attendance, staff/admin flows | P3 | pending |

## Recent Design Follow-ups

| Item | Priority | Status |
|---|---|---|
| Build missing mockups 25-33 (placement, skills, learning-path, resume-builder) | P1 | done (2026-09-11) - 01-37 all present (25 placement-dashboard, 26 placement-drives, 27 placement-drive-detail, 28 skill-profile, 29 skill-assessment, 30 assessment-active, 31 assessment-results, 32 learning-path, 33 resume-builder) |
| Wire real-data badges into admin/staff tabs | P1 | done (2026-09-13) - live dots in MorphTabBar: notifications unread, staff pending doubts, admin pending approvals, polled 30s |
| On-device animation sanity check (EASE_POP overshoot on tab enter) | P1 | pending |
| Port remaining tab nav directions (02 floating-pill, 03 segmented-glass, 04 expandable-sheet, 05 radial-fab) | P2 | in-progress - 02 done 2026-09-13 (FloatingPillTabBar + tabStyle preference + profile selector, commit d3bcab7); 03/04/05 remain |
| Add (tabs)/ai-tutor/index.tsx + (tabs)/discussions/index.tsx (or drop from ROLE_TABS) | P1 | done (2026-09-13) - thin shells over Learn sections, href wired to ROLE_TABS, tsc clean |
| Tab content clearance and Button UI overhaul | P1 | done (2026-09-05) - Button component in `mobile/components/ui.tsx` upgraded with tactile 3D raised styling, specular top highlight, diffused ambient glow shadow, frosted ivory secondary variant, fullWidth support, iconPosition ('left' | 'right'), and vertical/horizontal text alignment (includeFontPadding: false); Tab screen padding clearance resolved across all tab screens ((tabs)/create.tsx, (tabs)/profile.tsx, (tabs)/notifications.tsx, (tabs)/index.tsx, (tabs)/campus.tsx, (tabs)/admin/index.tsx, (tabs)/staff/index.tsx) and learn feature sections with paddingBottom: 110-115; FAB position raised to bottom: 96 in learn styles to clear floating tab bar |
| Learn tab full-screen layout and expandable Academic Hub | P1 | done (2026-09-05) - Removed 15 static browse cards from `mobile/app/(tabs)/learn.tsx` to give Discussions, Quizzes, Doubts, Grades, AI Tutor, and Lab 100% full-screen height; added expandable full-screen Academic Hub modal with search, category filtering, header trigger button, and right-edge floating side tab |
| Button navigation animations and liquid glassmorphic effects | P1 | done (2026-09-06) - Reanimated spring-physics press scale (withSpring) on bottom navigation tabs and general Button component; specular top border highlights and diffused glow shadows on active tabs and glass buttons; variant="glass" in Button; frosted semi-transparent tracks and glowing pills in SegmentedControl and Chip; Learn tab Resources trigger, TOOLS floating tab, and tab pills elevated with glassmorphism and specular highlights; zero emojis in any buttons; tsc and expo export clean |
| Screen architecture reorganization (Profile on Settings, Campus on Home, Materials on Learn) | P1 | done (2026-09-06) - Unified profile onto settings page itself; removed quick actions and materials from Home; moved campus study materials to Learn tab via LearnMaterialsSection; moved whole campus page (Attendance, Mentoring, Placement) to Home; updated ROLE_TABS in _layout.tsx to 5 student tabs; tsc and expo export clean |
| Staff tab and Create in same page | P1 | done (2026-09-06) - Unified Staff management operations and Create material workflow onto the same screen in `mobile/app/(tabs)/staff/index.tsx` and `mobile/app/(tabs)/create.tsx`; Extracted `mobile/components/features/staff/` (`StaffDashboardSection.tsx`, `StaffCreateSection.tsx`, `styles.ts`); Upgraded `SegmentedControl.tsx` with option object and Ionicons support; Staff dashboard features greeting, live stats, quick-create hero trigger, and 10 faculty operations; Create section provides note/paper/announcement publishing with subject chips, and shortcuts to create assignments and quizzes; Updated `ROLE_TABS` in `mobile/app/(tabs)/_layout.tsx` to 6 faculty tabs (index, learn, staff, ai-tutor, notifications, profile) and 8 admin tabs, hiding separate create tab for faculty/admin (href: null) while preserving 5-tab dock for students; Updated staff stack index header title to 'Staff & Create'; tsc and expo export clean |
| UI polish batch - 13 screens aligned to design system (assignments 3, timetable, placement 2, skills, career, settings 2, academic browser 2) | P1 | done (2026-08-31) - GlassCard, SectionHeader, Badge, EmptyState, SkeletonLoader, withAlpha, typography/spacing/radius tokens, reanimated stagger - 13 screens now match `vibet-product` tokens; `npx tsc --noEmit` clean, counts updated 2026-09-11: 78 routes, 23 hooks, 37 components |
| Update `opendesign/manifest.json` to include tab-navigation-enhancements mockups | P3 | done (2026-09-11) - rebuilt with full scan; manifest now lists tab-navigation-enhancements (6 files) and screen-mockups (37 files) |

## Repo Hygiene

| Item | Priority | Status |
|---|---|---|
| Fix duplicate profile screen (`(tabs)/profile.tsx` vs `profile/index.tsx`); decide on `profile/index.tsx` removal | P1 | done (2026-08-17) - `profile/index.tsx` deleted; `(tabs)/profile.tsx` and `profile/edit.tsx` remain |
| Fix quiz/[id] double registration in `app/_layout.tsx` (lines 89-90) | P1 | done (2026-08-15) - duplicate removed; single `headerShown: false` entry kept |
| Fix staff routes without (tabs) prefix (`/staff/marks`, `/staff/grades`) | P1 | done (2026-08-15) - quickActions now use `/(tabs)/staff/*` routes |
| Add lint script to `mobile/package.json` | P1 | done (2026-09-11) - `lint` and `lint:fix` (eslint) now present |
| Create README.md at repo root | P2 | done (2026-08-17) |
| Recreate backend venv (broken: no pyvenv.cfg) | P2 | done (2026-09-13) - backend/venv functional, python 3.11.9, pyvenv.cfg present; old PROJECT_STATUS.md claim is stale |
| Run `00005_fixes.sql` on live Supabase if not already applied (items table + role trigger) | P1 | pending - verify first |
| Convert hex-concat color spots in staff/admin screens to theme tokens | P2 | done (2026-08-17) - all hex-concat sites replaced with theme tokens (13 total across app screens); `withAlpha` + aurora tokens added in the theme token completion |
| Replace expo-router build internals import with public `@react-navigation/bottom-tabs` once installable | P2 | done (2026-08-17) - no public API exists; deep imports centralized in `lib/navigation.ts`, pinned to expo-router ~57, no new dependency |
| Rotate Supabase DB password + purge git history for `mobile/fix.js` credential leak | P1 | pending - fix.js removed from working tree 2026-08-30 (backup at C:\Users\DHIVAGAR\AppData\Local\Temp\opencode\fix.js.backup-2026-08-30, git rm staged), but git history still contains `db.okvsknmibqasaveihulo.supabase.co` + password; rotate password in Supabase dashboard, run `git filter-repo` or BFG, force-push, add `fix.js`/`*.backup*` to .gitignore - build blocker resolved, credential rotation still P1 pending 2026-08-31 |
| start-dev.bat port handling (busy 8081 -> 8082/8083 auto-detect) | P2 | done (2026-08-31) - start-dev.bat now auto-detects busy 8081 and falls back to 8082/8083 |
| Commit feature-branch backlog | P1 | done (2026-09-13) - 9 grouped commits on feat/ai-chat-and-glass-ui, tree clean; not pushed |
| Remove stray root node_modules/ (mobile/node_modules is the real one) | P2 | pending - verified 2026-09-13: both exist, root install is clutter, gitignored so safe to delete |
| git: feature-branch discipline; commits only via orchestrator | - | standing rule |