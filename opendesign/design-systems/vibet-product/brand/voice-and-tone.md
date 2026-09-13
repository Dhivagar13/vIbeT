# vIbeT Voice & Tone

## Core Voice Principles

| Principle | Description | Example |
|-----------|-------------|---------|
| **Approachable Expert** | Knowledgeable but never condescending. Like a helpful TA, not a lecturer. | "Here's how to submit your assignment" not "You must submit your assignment" |
| **Campus Energy** | Warm, lively, community-oriented. Reflects campus life vibrancy. | "Welcome back! Your study group is waiting." |
| **Action-First** | Lead with what the user can do. Minimize preamble. | "Tap to join the discussion" not "You can join the discussion by tapping" |
| **Inclusive by Default** | Language works for all roles (student, faculty, admin). Avoid role-jargon unless scoped. | "Your courses" not "Your enrolled sections" |

---

## Tone by Context

| Context | Tone | Example |
|---------|------|---------|
| **Onboarding** | Encouraging, clear, step-by-step | "Let's get you set up. First, tell us your role." |
| **Empty States** | Helpful, not blaming. Offer a clear next action. | "No discussions yet. Start one?" |
| **Errors** | Calm, specific, recoverable. No technical jargon. | "Couldn't load courses. Pull to retry." |
| **Success** | Brief confirmation, then forward motion. | "Assignment submitted. View grades →" |
| **Offline/Degraded** | Transparent, reassuring. | "You're offline. Changes sync when connected." |
| **Admin/Staff Tools** | Efficient, precise. Higher density okay. | "Bulk import: 247 students processed." |

---

## Casing Rules

| Element | Casing | Example |
|---------|--------|---------|
| **Screen Titles** | Title Case | "My Courses", "Campus Map", "Create Post" |
| **Tab Labels** | Title Case | "Home", "Learn", "Campus", "Create", "Profile" |
| **Button Labels** | Title Case | "Submit Assignment", "Join Group", "Save Changes" |
| **Section Headers** | Title Case | "Upcoming Deadlines", "Announcements" |
| **Body Copy** | Sentence case | "Your next class starts in 10 minutes." |
| **Placeholders** | Sentence case | "Search courses...", "Enter your message" |
| **Error Messages** | Sentence case | "Network request failed. Please try again." |
| **Badges/Chips** | Title Case | "Active", "Pending Review", "Draft" |
| **Navigation** | Title Case | "Settings", "Help & Support" |

---

## Punctuation

- **No trailing periods** on: button labels, tab labels, badge text, chip labels, toast messages, push notifications
- **Periods required** on: full sentences in body copy, error messages, help text, empty state messages
- **Exclamation points**: Use sparingly — only for genuine delight moments (onboarding completion, streak milestones). Max 1 per screen.
- **Oxford comma**: Yes, always in lists of 3+ items.

---

## Emoji Policy

| Context | Allowed? | Notes |
|---------|----------|-------|
| **UI Chrome** (tabs, buttons, headers) | ❌ No | Use Ionicons instead |
| **Empty State Illustrations** | ❌ No | Use Ionicons (large size) |
| **Chat/Message Content** | ✅ Yes | User-generated content only |
| **Push Notifications** | ⚠️ Rare | Only for celebration (🎉 streak, 🎓 graduation) |
| **Marketing/Comms** | ✅ Yes | External channels only |

---

## Numeric Formatting

| Format | Rule | Example |
|--------|------|---------|
| **Counts** | Compact for >999 | 1.2k, 15k, 1.2M |
| **Dates** | Relative when recent | "2h ago", "Yesterday", "Mar 15" |
| **Times** | 12hr with am/pm | "2:30 PM", "9:00 AM" |
| **Percentages** | Whole numbers unless <1% | "87%", "0.5%" |
| **File Sizes** | Human-readable | "2.4 MB", "512 KB" |
| **Phone Numbers** | Local format | "(555) 123-4567" |

---

## Role-Specific Language

| Role | Terminology | Avoid |
|------|-------------|-------|
| **Student** | "My courses", "Assignments", "Grades", "Study groups", "Campus events" | "Sections", "Rosters", "Enrollment records" |
| **Faculty** | "My courses", "Students", "Assignments", "Grades", "Announcements" | "Classes" (ambiguous), "Pupils" |
| **Admin** | "Users", "Courses", "Departments", "Analytics", "Settings" | "Students" (too narrow), "Teachers" |

---

## Accessibility Writing

- **Alt text for icons**: Only when icon conveys unique info not in adjacent text
- **Screen reader labels**: Match visible label + context (e.g., "Submit assignment, button")
- **Error announcements**: "Error: [message]. [Recovery action]."
- **Loading states**: "Loading [content type]..." not just "Loading..."

---

## Microcopy Patterns

| Pattern | Template | Example |
|---------|----------|---------|
| **Empty State** | `[Icon] + [Title] + [Message?] + [Action Button?]` | "No messages yet. Start a conversation?" |
| **Confirm Destructive** | "Delete [item]? This can't be undone." + [Cancel] [Delete] | "Delete this post? This can't be undone." |
| **Permission Request** | "[App] wants to [capability] to [benefit]." | "vIbeT wants to send notifications to keep you updated on deadlines." |
| **Onboarding Step** | "[Verb] your [noun]" | "Add your courses", "Join a study group" |

---

## Brand Name Usage

- **Always**: vIbeT (camel case, lowercase v, uppercase I, B, T)
- **Never**: VIBET, VibeT, vibet, Vibe T
- **Tagline** (if needed): "Your campus, connected"
- **App Store / Play Store**: "vIbeT — Campus Life"