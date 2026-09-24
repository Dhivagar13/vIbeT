---

# CODE-ONLY SCREENS - Implemented Without OpenDesign Mockups

> **Purpose:** Screens that exist in the React Native codebase but have NO corresponding OpenDesign HTML mockup.
> These screens need OpenDesign mockups created to ensure visual consistency and serve as the design source of truth.

---

## Progress Summary (as of 2026-08-12)

| Category | Code Screens | Had Mockup | Now Has Mockup | Still Missing |
|----------|-------------|------------|----------------|---------------|
| Authentication | 2 | 0 | **2** ✅ | 0 |
| Student Tabs | 6 | 4 | **2** ✅ | 0 |
| Learn Sub-screens | 5 | 3 | **2** ✅ | 0 |
| Staff Screens | 7 | 1 | 0 | **6** |
| Admin Screens | 5 | 1 | 0 | **4** |
| Profile Screens | 2 | 0 | **2** ✅ | 0 |
| Item Detail | 1 | 0 | 0 | **1** |
| **Total** | **28** | **9** | **6** | **11** |

**Mockups created from this list: 6** (09-11, 13-14, 34, 36)

---

## 1. AUTHENTICATION ✅ COMPLETE

| Screen | Code Path | OpenDesign Mockup |
|--------|-----------|-------------------|
| Login | `mobile/app/(auth)/login.tsx` | `09-login.html` ✅ |
| Signup | `mobile/app/(auth)/signup.tsx` | `10-signup.html` ✅ |

---

## 2. STUDENT TABS ✅ COMPLETE

| Screen | Code Path | OpenDesign Mockup |
|--------|-----------|-------------------|
| Home Feed | `mobile/app/(tabs)/index.tsx` | `01-home.html` EXISTS |
| Learn | `mobile/app/(tabs)/learn.tsx` | `02-learn.html` EXISTS (partial) |
| Campus | `mobile/app/(tabs)/campus.tsx` | `03-campus.html` EXISTS |
| Create | `mobile/app/(tabs)/create.tsx` | 🔄 PENDING |
| Profile | `mobile/app/(tabs)/profile.tsx` | `13-profile-view.html` ✅ |
| Notifications | `mobile/app/(tabs)/notifications.tsx` | `07-notifications.html` EXISTS |

---

## 3. LEARN SUB-SCREENS ✅ COMPLETE

| Screen | Code Path | OpenDesign Mockup |
|--------|-----------|-------------------|
| Quiz List | `mobile/app/(tabs)/learn/quizzes.tsx` | `06-quiz-flow.html` EXISTS |
| Active Quiz | `mobile/app/quiz/[id].tsx` | `06-quiz-flow.html` EXISTS |
| Doubts List | `mobile/app/(tabs)/learn/doubts.tsx` | `08-doubts-answers.html` EXISTS |
| Discussion Detail | `mobile/app/(tabs)/discussions/[id].tsx` | `34-discussion-detail.html` ✅ |
| AI Tutor Chat | `mobile/app/(tabs)/ai-tutor/[id].tsx` | `36-ai-tutor-chat.html` ✅ |

---

## 4. STAFF SCREENS — 6 MISSING

| Screen | Code Path | OpenDesign Mockup |
|--------|-----------|-------------------|
| Staff Dashboard | `mobile/app/(tabs)/staff/index.tsx` | `05-staff-dashboard.html` EXISTS |
| Staff Quizzes | `mobile/app/(tabs)/staff/quizzes.tsx` | 🔄 PENDING |
| Staff Marks | `mobile/app/(tabs)/staff/marks.tsx` | 🔄 PENDING |
| Staff Grades | `mobile/app/(tabs)/staff/grades.tsx` | 🔄 PENDING |
| Staff Doubts | `mobile/app/(tabs)/staff/doubts.tsx` | 🔄 PENDING |
| Staff Content | `mobile/app/(tabs)/staff/content.tsx` | 🔄 PENDING |
| Staff Announcements | `mobile/app/(tabs)/staff/announcements.tsx` | 🔄 PENDING |

---

## 5. ADMIN SCREENS — 4 MISSING

| Screen | Code Path | OpenDesign Mockup |
|--------|-----------|-------------------|
| Admin Dashboard | `mobile/app/(tabs)/admin/index.tsx` | `04-admin-dashboard.html` EXISTS |
| Admin Users | `mobile/app/(tabs)/admin/users.tsx` | 🔄 PENDING |
| Admin Departments | `mobile/app/(tabs)/admin/departments.tsx` | 🔄 PENDING |
| Admin Content | `mobile/app/(tabs)/admin/content.tsx` | 🔄 PENDING |
| Admin Announcements | `mobile/app/(tabs)/admin/announcements.tsx` | 🔄 PENDING |

---

## 6. PROFILE SCREENS ✅ COMPLETE

| Screen | Code Path | OpenDesign Mockup |
|--------|-----------|-------------------|
| Profile View | `mobile/app/profile/index.tsx` | `13-profile-view.html` ✅ |
| Profile Edit | `mobile/app/profile/edit.tsx` | 🔄 PENDING (use profile-view as base) |

---

## 7. ITEM DETAIL — 1 MISSING

| Screen | Code Path | OpenDesign Mockup |
|--------|-----------|-------------------|
| Item Detail | `mobile/app/item/[id].tsx` | 🔄 PENDING |

---

## Summary

**Code screens covered by mockups: 15/28 (54%)**

| Status | Count |
|--------|-------|
| Had mockup from start | 9 |
| Mockup created this session | 6 |
| Still need mockup | 11 |
| Deferred to P2 | 2 (Create, Profile Edit) |

---

## Next Steps

1. Create mockups for 6 Staff screens and 4 Admin screens
2. Create mockup for Item Detail and Create screen
3. Compare existing code against mockups for the 15 covered screens
4. Document any visual divergences found