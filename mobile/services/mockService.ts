/**
 * Service layer that wraps lib/api calls with offline / missing-table fallback to mockData.
 * Screens can import from here instead of calling Supabase directly.
 * Existing lib/api pattern is preserved - this is an alternative facade, not a replacement.
 */
import NetInfo from '@react-native-community/netinfo';

import { placementApi } from '../lib/api/placement';
import { quizApi } from '../lib/api/quiz';
import { assignmentsApi } from '../lib/api/assignments';
import { timetableApi } from '../lib/api/timetable';
import { calendarApi } from '../lib/api/calendar';
import { skillsApi } from '../lib/api/skills';

import {
  mockDrives,
  mockQuizzes,
  mockAssignments,
  mockTimetableSlots,
  mockCalendarEvents,
  mockSkillAssessments,
} from '../data/mockData';

import type { PlacementDrive, Quiz, Assignment, TimetableSlot, SkillAssessment } from '../lib/types';
import type { AcademicEvent, AcademicEventType } from '../lib/api/calendar';

// ---- Fallback predicates ----

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string; error?: string };
  const code = e.code;
  const msg = e.message ?? e.error ?? '';
  return code === '42P01' || msg.includes('does not exist') || msg.includes('42P01');
}

function isNetworkError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { message?: string; error?: string };
  const msg = (e.message ?? e.error ?? '').toLowerCase();
  return (
    msg.includes('network request failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('fetch failed') ||
    msg.includes('networkerror') ||
    msg.includes('offline') ||
    msg.includes('connection') ||
    msg.includes('timeout')
  );
}

export function shouldUseMockFallback(error: unknown): boolean {
  return isMissingTable(error) || isNetworkError(error);
}

async function isDeviceOffline(): Promise<boolean> {
  try {
    const state = await NetInfo.fetch();
    return state.isConnected === false;
  } catch {
    return false;
  }
}

// Generic helper: try real fetch, fallback to mock on recoverable error or offline
async function withFallback<T>(fetcher: () => Promise<T>, fallback: () => T | Promise<T>): Promise<T> {
  // Optional pre-check: if we already know we're offline, skip network call
  const offline = await isDeviceOffline();
  if (offline) {
    return fallback();
  }
  try {
    const result = await fetcher();
    // Empty-array fallback: if real API returned [] but we have mocks, use mocks for better demo
    // Caller should handle empty vs intentional empty; this helper only covers exceptions
    return result;
  } catch (e) {
    if (shouldUseMockFallback(e)) {
      return fallback();
    }
    throw e;
  }
}

// ---- Drives Service ----

export interface DrivesService {
  listDrives(params?: { department_id?: string; status?: string }): Promise<PlacementDrive[]>;
  getDrive(id: string): Promise<PlacementDrive | null>;
}

function filterMockDrives(params?: { department_id?: string; status?: string }): PlacementDrive[] {
  let out = [...mockDrives];
  if (params?.department_id) out = out.filter((d) => d.department_id === params.department_id);
  if (params?.status) out = out.filter((d) => d.status === params.status);
  return out;
}

export const drivesService: DrivesService = {
  async listDrives(params) {
    return withFallback(
      async () => {
        const data = await placementApi.listDrives(params);
        const drives = (data as unknown as PlacementDrive[]) ?? [];
        // If Supabase returns empty (e.g., no rows in fresh DB), show mocks so screens are not blank
        if (drives.length === 0) return filterMockDrives(params);
        return drives;
      },
      () => filterMockDrives(params),
    );
  },

  async getDrive(id) {
    return withFallback(
      async (): Promise<PlacementDrive | null> => {
        const data = (await placementApi.getDrive(id)) as unknown as PlacementDrive | null;
        if (!data) return mockDrives.find((d) => d.id === id) ?? null;
        return data;
      },
      () => mockDrives.find((d) => d.id === id) ?? null,
    );
  },
};

// ---- Quizzes Service ----

export interface QuizzesService {
  listQuizzes(): Promise<Quiz[]>;
  fetchQuiz(id: string): Promise<Quiz>;
}

export const quizzesService: QuizzesService = {
  async listQuizzes() {
    return withFallback(
      async () => {
        const data = await quizApi.listQuizzes();
        if (!data || data.length === 0) return mockQuizzes;
        return data;
      },
      () => mockQuizzes,
    );
  },

  async fetchQuiz(id) {
    return withFallback(
      async () => quizApi.fetchQuiz(id),
      () => {
        const found = mockQuizzes.find((q) => q.id === id);
        if (!found) throw new Error('Quiz not found');
        return found;
      },
    );
  },
};

// ---- Assignments Service ----

export interface AssignmentsService {
  listAssignments(subjectId?: string): Promise<Assignment[]>;
  getAssignment(id: string): Promise<Assignment | null>;
}

export const assignmentsService: AssignmentsService = {
  async listAssignments(subjectId) {
    return withFallback(
      async () => {
        const data = await assignmentsApi.listAssignments(subjectId);
        // assignmentsApi already handles 42P01 -> [], but we still want mock when empty for demo
        if (!data || data.length === 0) {
          let mocks = [...mockAssignments];
          if (subjectId) mocks = mocks.filter((a) => a.subject_id === subjectId);
          return mocks;
        }
        return data as unknown as Assignment[];
      },
      () => {
        let mocks = [...mockAssignments];
        if (subjectId) mocks = mocks.filter((a) => a.subject_id === subjectId);
        return mocks;
      },
    );
  },

  async getAssignment(id) {
    return withFallback(
      async (): Promise<Assignment | null> => {
        const data = (await assignmentsApi.getAssignment(id)) as unknown as Assignment | null;
        if (!data) return mockAssignments.find((a) => a.id === id) ?? null;
        return data;
      },
      () => mockAssignments.find((a) => a.id === id) ?? null,
    );
  },
};

// ---- Timetable Service ----

export interface TimetableService {
  listSlots(dayOfWeek?: number): Promise<TimetableSlot[]>;
  listWeek(): Promise<TimetableSlot[]>;
}

export const timetableService: TimetableService = {
  async listSlots(dayOfWeek) {
    return withFallback(
      async () => {
        const data = await timetableApi.listSlots(dayOfWeek);
        if (!data || data.length === 0) {
          if (dayOfWeek !== undefined) return mockTimetableSlots.filter((s) => s.day_of_week === dayOfWeek);
          return mockTimetableSlots;
        }
        return data;
      },
      () => {
        if (dayOfWeek !== undefined) return mockTimetableSlots.filter((s) => s.day_of_week === dayOfWeek);
        return mockTimetableSlots;
      },
    );
  },

  async listWeek() {
    return withFallback(
      async () => {
        const data = await timetableApi.listWeek();
        if (!data || data.length === 0) return mockTimetableSlots;
        return data;
      },
      () => mockTimetableSlots,
    );
  },
};

// ---- Calendar Service ----

export interface CalendarService {
  listEvents(params?: { from?: string; to?: string; type?: AcademicEventType }): Promise<AcademicEvent[]>;
  listMonth(year: number, month: number): Promise<AcademicEvent[]>;
  getEvent(id: string): Promise<AcademicEvent | null>;
}

function filterMockCalendar(params?: { from?: string; to?: string; type?: AcademicEventType }): AcademicEvent[] {
  let out = [...mockCalendarEvents];
  if (params?.type) out = out.filter((e) => e.type === params.type);
  if (params?.from) out = out.filter((e) => e.date >= params.from!);
  if (params?.to) out = out.filter((e) => e.date <= params.to!);
  return out;
}

export const calendarService: CalendarService = {
  async listEvents(params) {
    return withFallback(
      async () => {
        const data = await calendarApi.listEvents(params);
        // calendarApi already falls back to STATIC_EVENTS, but we prefer mockCalendarEvents for consistency
        if (!data || data.length === 0) return filterMockCalendar(params);
        return data;
      },
      () => filterMockCalendar(params),
    );
  },

  async listMonth(year, month) {
    const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const toDate = new Date(year, month + 1, 0);
    const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(toDate.getDate()).padStart(2, '0')}`;
    return this.listEvents({ from, to });
  },

  async getEvent(id) {
    return withFallback(
      async (): Promise<AcademicEvent | null> => {
        const data = await calendarApi.getEvent(id);
        if (!data) return mockCalendarEvents.find((e) => e.id === id) ?? null;
        return data;
      },
      () => mockCalendarEvents.find((e) => e.id === id) ?? null,
    );
  },
};

// ---- Skills Service ----

export interface SkillsService {
  listAssessments(skillId?: string): Promise<SkillAssessment[]>;
  getAssessment(id: string): Promise<SkillAssessment>;
  listProjects?(skillId?: string): Promise<unknown>;
}

export const skillsService: SkillsService = {
  async listAssessments(skillId) {
    return withFallback(
      async () => {
        const data = await skillsApi.listAssessments(skillId);
        if (!data || data.length === 0) {
          return skillId ? mockSkillAssessments.filter((a) => a.skill_id === skillId) : mockSkillAssessments;
        }
        return data as unknown as SkillAssessment[];
      },
      () => (skillId ? mockSkillAssessments.filter((a) => a.skill_id === skillId) : mockSkillAssessments),
    );
  },

  async getAssessment(id) {
    return withFallback(
      async () => (await skillsApi.getAssessment(id)) as unknown as SkillAssessment,
      () => {
        const found = mockSkillAssessments.find((a) => a.id === id);
        if (!found) throw new Error('Assessment not found');
        return found;
      },
    );
  },
};

// ---- Re-export helpers for direct screen use ----

export const mockService = {
  drives: drivesService,
  quizzes: quizzesService,
  assignments: assignmentsService,
  timetable: timetableService,
  calendar: calendarService,
  skills: skillsService,
};

export type MockService = typeof mockService;
