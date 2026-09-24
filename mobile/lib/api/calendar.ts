import { supabase } from '../supabase';

export type AcademicEventType = 'exam' | 'holiday' | 'deadline' | 'event';

export interface AcademicEvent {
  id: string;
  title: string;
  date: string;
  type: AcademicEventType;
  description: string | null;
  created_at: string;
}

function isMissingTable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const e = error as { code?: string; message?: string };
  return e.code === '42P01' || (e.message?.includes('does not exist') ?? false);
}

export const STATIC_EVENTS: AcademicEvent[] = [
  { id: 'static-1', title: 'Orientation Week', date: new Date(new Date().getFullYear(), new Date().getMonth(), 2).toISOString().slice(0, 10), type: 'event', description: 'Welcome and campus orientation for new semester', created_at: new Date().toISOString() },
  { id: 'static-2', title: 'IAT-1 Examinations', date: new Date(new Date().getFullYear(), new Date().getMonth(), 8).toISOString().slice(0, 10), type: 'exam', description: 'Internal Assessment Test 1 for all departments', created_at: new Date().toISOString() },
  { id: 'static-3', title: 'Project Proposal Deadline', date: new Date(new Date().getFullYear(), new Date().getMonth(), 12).toISOString().slice(0, 10), type: 'deadline', description: 'Final date to submit mini project proposals', created_at: new Date().toISOString() },
  { id: 'static-4', title: 'Diwali Holiday', date: new Date(new Date().getFullYear(), new Date().getMonth(), 18).toISOString().slice(0, 10), type: 'holiday', description: 'College closed for Diwali', created_at: new Date().toISOString() },
  { id: 'static-5', title: 'IAT-2 Examinations', date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 5).toISOString().slice(0, 10), type: 'exam', description: 'Internal Assessment Test 2', created_at: new Date().toISOString() },
  { id: 'static-6', title: 'Lab Record Submission', date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 15).toISOString().slice(0, 10), type: 'deadline', description: 'Submit completed lab records to coordinators', created_at: new Date().toISOString() },
  { id: 'static-7', title: 'Annual Tech Fest', date: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 22).toISOString().slice(0, 10), type: 'event', description: 'Inter-college technical festival', created_at: new Date().toISOString() },
  { id: 'static-8', title: 'Semester End Examinations', date: new Date(new Date().getFullYear(), new Date().getMonth() + 2, 1).toISOString().slice(0, 10), type: 'exam', description: 'University semester examinations begin', created_at: new Date().toISOString() },
];

function filterStatic(params?: { from?: string; to?: string; type?: AcademicEventType }): AcademicEvent[] {
  let filtered = [...STATIC_EVENTS];
  if (params?.type) filtered = filtered.filter((e) => e.type === params.type);
  if (params?.from) filtered = filtered.filter((e) => e.date >= params.from!);
  if (params?.to) filtered = filtered.filter((e) => e.date <= params.to!);
  return filtered;
}

export const calendarApi = {
  listEvents: async (params?: { from?: string; to?: string; type?: AcademicEventType }): Promise<AcademicEvent[]> => {
    try {
      let query = supabase.from('academic_events').select('*').order('date', { ascending: true });
      if (params?.from) query = query.gte('date', params.from);
      if (params?.to) query = query.lte('date', params.to);
      if (params?.type) query = query.eq('type', params.type);
      const { data, error } = await query;
      if (error) throw error;
      const rows = (data as AcademicEvent[]) ?? [];
      if (rows.length === 0) return filterStatic(params);
      return rows;
    } catch (e) {
      if (isMissingTable(e)) return filterStatic(params);
      throw e;
    }
  },
  listMonth: async (year: number, month: number): Promise<AcademicEvent[]> => {
    const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const toDate = new Date(year, month + 1, 0);
    const to = `${year}-${String(month + 1).padStart(2, '0')}-${String(toDate.getDate()).padStart(2, '0')}`;
    return calendarApi.listEvents({ from, to });
  },
  getEvent: async (id: string): Promise<AcademicEvent | null> => {
    try {
      const { data, error } = await supabase.from('academic_events').select('*').eq('id', id).single();
      if (error) throw error;
      return data as AcademicEvent;
    } catch (e) {
      if (isMissingTable(e)) return STATIC_EVENTS.find((ev) => ev.id === id) ?? null;
      throw e;
    }
  },
};
