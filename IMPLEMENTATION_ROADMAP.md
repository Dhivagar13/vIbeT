---

# IMPLEMENTATION ROADMAP

> **Purpose:** Phased plan to convert the OpenDesign prototype into a production-ready college department application.
> This file is the single source of truth for what to build, in what order, and what depends on what.

---

## Current State (as of 2026-08-12)

### What Exists
- **37 OpenDesign HTML mockups** (01-37) covering: All P0 & P1 screens + original 8
- **6 Tab Navigation explorations** (baseline, floating pill, segmented glass, expandable sheet, radial FAB, morphing adaptive)
- **Design system** with tokens, UI kit, brand guidelines
- **React Native Expo app** with 28 screen files, 16 components, Supabase backend integration
- **Supabase DB live** with tables for users, items, attendance, mentoring, placements, doubts, answers, quizzes, notifications

### What's Missing
- **18 P2 screens** need OpenDesign mockups (see `MISSING_SCREENS.md`)
- **11 code screens** need OpenDesign mockups to verify design fidelity (see `CODE_ONLY_SCREENS.md`)
- **No web app** exists yet (currently mobile-only via Expo)

---

## Phase 1: DESIGN COMPLETION ✅ **PHASE 1A-D COMPLETE**

### Phase 1A - P0 Critical Mockups ✅ DONE
| # | Mockup | File | Status |
|---|--------|------|--------|
| 1 | `login.html` | `09-login.html` | ✅ |
| 2 | `signup.html` | `10-signup.html` | ✅ |
| 3 | `forgot-password.html` | `11-forgot-password.html` | ✅ |
| 4 | `student-dashboard.html` | `12-student-dashboard.html` | ✅ |
| 5 | `profile-view.html` | `13-profile-view.html` | ✅ |
| 6 | `settings.html` | `14-settings.html` | ✅ |

### Phase 1B - P1 Academic Mockups ✅ DONE
| # | Mockup | File | Status |
|---|--------|------|--------|
| 7 | `subjects.html` | `15-subjects.html` | ✅ |
| 8 | `notes-list.html` | `16-notes-list.html` | ✅ |
| 9 | `note-detail.html` | `17-note-detail.html` | ✅ |
| 10 | `question-papers.html` | `18-question-papers.html` | ✅ |
| 11 | `assignments.html` | `20-assignments.html` | ✅ |
| 12 | `marks.html` | `21-marks.html` | ✅ |
| 13 | `grades.html` | `22-grades.html` | ✅ |
| 14 | `attendance.html` | `23-attendance.html` | ✅ |
| 15 | `timetable.html` | `24-timetable.html` | ✅ |

### Phase 1C - P1 Placement & Skills Mockups ✅ DONE
| # | Mockup | File | Status |
|---|--------|------|--------|
| 16 | `placement-dashboard.html` | `25-placement-dashboard.html` | ✅ |
| 17 | `placement-drives.html` | `26-placement-drives.html` | ✅ |
| 18 | `skill-profile.html` | `28-skill-profile.html` | ✅ |
| 19 | `skill-assessment.html` | `29-skill-assessment.html` | ✅ |
| 20 | `learning-path.html` | `32-learning-path.html` | ✅ |
| 21 | `resume-builder.html` | `33-resume-builder.html` | ✅ |

### Phase 1D - P1 Learn Enhancements ✅ DONE
| # | Mockup | File | Status |
|---|--------|------|--------|
| 22 | `discussion-detail.html` | `34-discussion-detail.html` | ✅ |
| 23 | `new-discussion.html` | `35-new-discussion.html` | ✅ |
| 24 | `ai-tutor-chat.html` | `36-ai-tutor-chat.html` | ✅ |
| 25 | `grades-view.html` | `37-grades-view.html` | ✅ |

### Phase 1E - P2 Mockups (Next Session)
| # | Mockup | Priority | Status |
|---|--------|----------|--------|
| 26 | `academic-calendar.html` | P2 | 🔄 PENDING |
| 27 | `assignment-detail.html` | P2 | 🔄 PENDING |
| 28 | `placement-apply.html` | P2 | 🔄 PENDING |
| 29 | `placement-my-applications.html` | P2 | 🔄 PENDING |
| 30 | `projects.html` | P2 | 🔄 PENDING |
| 31 | `project-detail.html` | P2 | 🔄 PENDING |
| 32 | `career-paths.html` | P2 | 🔄 PENDING |
| 33 | `job-roles.html` | P2 | 🔄 PENDING |
| 34 | `companies.html` | P2 | 🔄 PENDING |
| 35 | `company-detail.html` | P2 | 🔄 PENDING |
| 36 | `resume-templates.html` | P2 | 🔄 PENDING |
| 37 | `interview-prep.html` | P2 | 🔄 PENDING |
| 38 | `interview-questions.html` | P2 | 🔄 PENDING |
| 39 | `lab-submissions.html` | P2 | 🔄 PENDING |
| 40 | `academic-analytics.html` | P2 | 🔄 PENDING |
| 41 | `quiz-analytics.html` | P2 | 🔄 PENDING |
| 42 | `placement-analytics.html` | P2 | 🔄 PENDING |
| 43 | `leaderboard.html` | P2 | 🔄 PENDING |
| 44 | `achievements.html` | P2 | 🔄 PENDING |
| 45 | `faculty-dashboard.html` | P2 | 🔄 PENDING |
| 46 | `faculty-students.html` | P2 | 🔄 PENDING |
| 47 | `faculty-student-detail.html` | P2 | 🔄 PENDING |
| 48 | `faculty-notes-manage.html` | P2 | 🔄 PENDING |
| 49 | `faculty-assignments-manage.html` | P2 | 🔄 PENDING |
| 50 | `faculty-marks-entry.html` | P2 | 🔄 PENDING |
| 51 | `faculty-doubts-manage.html` | P2 | 🔄 PENDING |
| 52 | `faculty-reports.html` | P2 | 🔄 PENDING |
| 53 | `admin-users.html` | P2 | 🔄 PENDING |
| 54 | `admin-user-detail.html` | P2 | 🔄 PENDING |
| 55 | `admin-departments.html` | P2 | 🔄 PENDING |
| 56 | `admin-roles.html` | P2 | 🔄 PENDING |
| 57 | `admin-content.html` | P2 | 🔄 PENDING |
| 58 | `admin-announcements.html` | P2 | 🔄 PENDING |
| 59 | `admin-reports.html` | P2 | 🔄 PENDING |
| 60 | `admin-settings.html` | P2 | 🔄 PENDING |
| 61 | `notification-preferences.html` | P2 | 🔄 PENDING |
| 62 | `privacy-settings.html` | P2 | 🔄 PENDING |
| 63 | `about.html` | P2 | 🔄 PENDING |
| 64 | `notification-detail.html` | P2 | 🔄 PENDING |
| 65 | `notification-settings.html` | P2 | 🔄 PENDING |

---

## Phase 2: FOUNDATION (Code Changes) — **READY TO START**

**Goal:** Build the reusable foundation that all screens depend on.

### Phase 2A - Design Token Migration
- [ ] Extract all design tokens from CSS into TypeScript constants
- [ ] Create `theme.ts` with light/dark mode support
- [ ] Create `tokens/` directory with colors, typography, spacing, shadows
- [ ] Verify all existing components use tokens (not hard-coded values)

### Phase 2B - Component Library
- [ ] Audit existing 16 components against UI kit
- [ ] Fix any components that don't match OpenDesign mockups
- [ ] Add missing shared components:
  - [ ] `Modal` / `BottomSheet`
  - [ ] `Tabs` (segmented control)
  - [ ] `ProgressBar` / `CircularProgress`
  - [ ] `Calendar` / `DatePicker`
  - [ ] `Table` / `DataTable`
  - [ ] `Charts` (line, bar, radar, pie)
  - [ ] `EmptyState` variants
  - [ ] `LoadingState` variants
  - [ ] `ErrorState` component

### Phase 2C - Navigation Architecture
- [ ] Review and finalize tab structure for all roles
- [ ] Implement proper deep linking
- [ ] Add breadcrumb/back navigation patterns
- [ ] Create navigation types for type-safe routing

### Phase 2D - Mock Data Architecture
- [ ] Create `data/` directory with typed mock data
- [ ] Create `services/` directory with service interfaces
- [ ] Ensure all screens use services, not direct Supabase calls
- [ ] Create mock implementations for offline development

---

## Phase 3: CORE LAYOUT (Code Changes)

**Goal:** Build the application shell that all screens render inside.

### Phase 3A - App Shell
- [ ] Implement responsive layout system
- [ ] Build mobile bottom navigation
- [ ] Build tablet/desktop sidebar navigation
- [ ] Add top bar with search, notifications, profile
- [ ] Implement theme toggle (light/dark)

### Phase 3B - Glass System
- [ ] Implement Liquid Glass components
- [ ] Add backdrop-filter fallbacks for unsupported devices
- [ ] Create glass card variants (elevated, flat, interactive)
- [ ] Ensure glass effects work on both themes

### Phase 3C - Responsive Breakpoints
- [ ] Mobile (375px) - bottom nav, stacked cards
- [ ] Tablet (768px) - collapsible sidebar, 2-column layouts
- [ ] Desktop (1024px) - full sidebar, 3-column layouts
- [ ] Large Desktop (1440px) - expanded views

---

## Phase 4: STUDENT CORE (Code Changes)

**Goal:** Implement the highest-priority student screens.

### Phase 4A - Authentication
- [ ] Login screen with form validation
- [ ] Signup screen with role selection
- [ ] Forgot password flow
- [ ] Onboarding flow
- [ ] Session management

### Phase 4B - Dashboard
- [ ] Student dashboard with stats cards
- [ ] GPA/attendance widgets
- [ ] Upcoming deadlines
- [ ] Recent activity feed
- [ ] Quick actions grid

### Phase 4C - Academic
- [ ] Subjects list with semester filter
- [ ] Notes list with search/filter
- [ ] Note detail view
- [ ] Question papers list
- [ ] Assignments with submission
- [ ] Marks/grades view
- [ ] Attendance tracker
- [ ] Timetable view

### Phase 4D - Communication
- [ ] Discussion list (enhance existing)
- [ ] Discussion detail with replies
- [ ] New discussion form
- [ ] Doubt list (enhance existing)
- [ ] Doubt detail with answers
- [ ] Ask doubt form
- [ ] Announcements list
- [ ] Announcement detail

### Phase 4E - Notifications
- [ ] Notification list (enhance existing)
- [ ] Notification detail
- [ ] Mark as read/unread
- [ ] Filter by category
- [ ] Notification preferences

---

## Phase 5: PLACEMENT & SKILLS (Code Changes)

**Goal:** Implement the placement preparation and skills modules.

### Phase 5A - Placement
- [ ] Placement dashboard
- [ ] Placement drives list
- [ ] Drive detail with application
- [ ] My applications tracker
- [ ] Company profiles

### Phase 5B - Skills
- [ ] Skill profile with radar chart
- [ ] Skill assessment flow
- [ ] Assessment results
- [ ] Learning path view
- [ ] Projects/portfolio

### Phase 5C - Career
- [ ] Career paths explorer
- [ ] Job roles directory
- [ ] Resume builder
- [ ] Resume templates
- [ ] Interview preparation hub

### Phase 5D - Quiz System
- [ ] Enhance existing quiz flow
- [ ] Add quiz analytics
- [ ] Add mock test mode
- [ ] Add company-specific quizzes

---

## Phase 6: ANALYTICS (Code Changes)

**Goal:** Build analytics and progress tracking.

### Phase 6A - Student Analytics
- [ ] Academic performance charts
- [ ] Quiz performance trends
- [ ] Study consistency tracker
- [ ] Weak area identification
- [ ] Placement readiness score

### Phase 6B - Gamification
- [ ] Achievement badges
- [ ] Leaderboard
- [ ] Streaks and milestones
- [ ] Points system

---

## Phase 7: FACULTY & ADMIN (Code Changes)

**Goal:** Build role-specific dashboards for faculty and admin.

### Phase 7A - Faculty
- [ ] Faculty dashboard
- [ ] Student overview
- [ ] Student detail view
- [ ] Notes management
- [ ] Assignment management
- [ ] Marks entry
- [ ] Doubt management
- [ ] Reports generation

### Phase 7B - Admin
- [ ] Admin dashboard (enhance existing)
- [ ] User management
- [ ] Department management
- [ ] Role management
- [ ] Content moderation
- [ ] Announcement management
- [ ] System reports
- [ ] Settings

---

## Phase 8: VALIDATION (No New Code)

**Goal:** Validate the entire application against the OpenDesign prototype.

### Phase 8A - Visual Validation
- [ ] Compare every screen against its mockup
- [ ] Fix color, typography, spacing mismatches
- [ ] Verify glass effects render correctly
- [ ] Check dark mode consistency
- [ ] Test responsive layouts

### Phase 8B - UX Validation
- [ ] Test all navigation flows
- [ ] Verify form submissions
- [ ] Test error states
- [ ] Test loading states
- [ ] Test empty states
- [ ] Test offline behavior

### Phase 8C - Code Quality
- [ ] Run TypeScript compiler (zero errors)
- [ ] Run ESLint (zero warnings)
- [ ] Remove unused code
- [ ] Remove unused dependencies
- [ ] Verify no console errors

---

## Dependency Graph

```
Phase 1 (Design) ──> Phase 2 (Foundation) ──> Phase 3 (Layout)
                                                    │
                                                    ├──> Phase 4 (Student Core)
                                                    │         │
                                                    │         ├──> Phase 5 (Placement & Skills)
                                                    │         │         │
                                                    │         │         └──> Phase 6 (Analytics)
                                                    │         │
                                                    │         └──> Phase 7 (Faculty & Admin)
                                                    │
                                                    └──> Phase 8 (Validation)
```

---

## Estimated Effort

| Phase | Mockups | Code Files | Complexity | Status |
|-------|---------|------------|------------|--------|
| Phase 1 | 37 HTML files | 0 | Medium | ✅ **DONE** |
| Phase 2 | 0 | ~15 files | High | 🔄 **READY** |
| Phase 3 | 0 | ~8 files | High | ⏳ PENDING |
| Phase 4 | 0 | ~25 files | High | ⏳ PENDING |
| Phase 5 | 0 | ~20 files | Medium | ⏳ PENDING |
| Phase 6 | 0 | ~10 files | Medium | ⏳ PENDING |
| Phase 7 | 0 | ~18 files | Medium | ⏳ PENDING |
| Phase 8 | 0 | 0 (validation) | Low | ⏳ PENDING |

---

## Rules of Engagement

1. **Design before code** - Never implement a screen without an OpenDesign mockup
2. **Mockup is source of truth** - If code and mockup disagree, mockup wins
3. **One phase at a time** - Don't skip ahead without completing prerequisites
4. **Verify after each phase** - Run TypeScript compiler and lint after every change
5. **No dead code** - If you create it, use it. If you don't need it, don't create it
6. **Mobile-first** - Design for mobile, enhance for tablet/desktop
7. **Token-driven** - All visual values come from design tokens, never hard-coded

---

## Next Session Starts Here

**Current Phase:** Phase 2 (Foundation) - Ready to begin implementation
**Blockers:** None - design complete for P0/P1
**Decision needed:** Should we create P2 mockups first, or start Phase 2 Foundation implementation?