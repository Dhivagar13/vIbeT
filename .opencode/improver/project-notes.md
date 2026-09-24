# vIbeT project notes (project-local improver log)

Fingerprint 2026-09-13: Expo SDK 57, RN 0.86, TS 6, expo-router 57, Zustand,
reanimated 4.5, Supabase live, FastAPI 0.2.0 backend, branch
feat/ai-chat-and-glass-ui.

Stack signature: mobile/app 78 tsx (74 screens + 4 _layout), components 25
shared + 12 feature (learn 8, campus 4, staff 4), hooks 23 files, lib/api 24
domain + barrel, data/mockData.ts + services/mockService.ts,
backend/app/api/routes.py (stats, announcements, placement/drives),
supabase/migrations 17 files, opendesign 37 screen + 6 tab-nav mockups.

Adaptations: none required, global agent toolsets fit. Project-specific
rules: run mobile commands from mobile/ dir, adb at
D:\04-Development\Android\SDK\platform-tools\adb.exe, start-dev.bat falls
back 8081 to 8082/8083, supabase db push per new migration.

2026-09-13 analysis: theme toggle verified (TopBar tablet/desktop +
(tabs)/profile mobile, provider resolves preference/system), deep linking +
typed routing + badges verified live, backend venv OK (python 3.11.9).
eas.json error reported by user belongs to DTalk project, out of scope here
(no eas.json in vIbeT).

Open P1: commit backlog (full restructure uncommitted, 3 old commits only),
ai-tutor/discussions tab index missing, 00005 live verify, credential
rotation + history purge. Open P2: as-never cleanup (75 sites), port tab
directions 02-05, root node_modules removal. Open P3: sidebar, breadcrumb,
placement drill, streaks dashboards, manual smoke.
