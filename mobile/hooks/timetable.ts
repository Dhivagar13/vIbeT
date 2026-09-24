import { useState, useEffect, useCallback } from 'react';
import { timetableApi } from '../lib/api/timetable';
import type { TimetableSlot } from '../lib/types';

const MOCK_SLOTS: TimetableSlot[] = [
  { id: 'mock-1-1', day_of_week: 1, start_time: '08:00', end_time: '08:30', subject_id: null, faculty_id: null, room: 'Campus Cafeteria', slot_type: 'break', created_at: new Date().toISOString(), subjects: { name: 'Breakfast', code: null }, profiles: null },
  { id: 'mock-1-2', day_of_week: 1, start_time: '08:30', end_time: '09:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 201', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Data Structures', code: 'CS201' }, profiles: { full_name: 'Prof. Sharma', username: 'sharma', avatar_url: null } },
  { id: 'mock-1-3', day_of_week: 1, start_time: '09:30', end_time: '10:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 105', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Database Systems', code: 'CS302' }, profiles: { full_name: 'Dr. Gupta', username: 'gupta', avatar_url: null } },
  { id: 'mock-1-4', day_of_week: 1, start_time: '11:00', end_time: '13:00', subject_id: null, faculty_id: null, room: 'Lab Block, Room 3', slot_type: 'lab', created_at: new Date().toISOString(), subjects: { name: 'Operating Systems Lab', code: 'CS304' }, profiles: { full_name: 'Prof. Joshi', username: 'joshi', avatar_url: null } },
  { id: 'mock-1-5', day_of_week: 1, start_time: '14:00', end_time: '15:00', subject_id: null, faculty_id: null, room: 'CS Building, Room 208', slot_type: 'tutorial', created_at: new Date().toISOString(), subjects: { name: 'Computer Networks', code: 'CS303' }, profiles: { full_name: 'Dr. Kumar', username: 'kumar', avatar_url: null } },
  { id: 'mock-2-1', day_of_week: 2, start_time: '08:00', end_time: '08:30', subject_id: null, faculty_id: null, room: 'Campus Cafeteria', slot_type: 'break', created_at: new Date().toISOString(), subjects: { name: 'Breakfast', code: null }, profiles: null },
  { id: 'mock-2-2', day_of_week: 2, start_time: '08:30', end_time: '09:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 201', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Data Structures', code: 'CS201' }, profiles: { full_name: 'Prof. Sharma', username: 'sharma', avatar_url: null } },
  { id: 'mock-2-3', day_of_week: 2, start_time: '09:30', end_time: '10:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 105', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Database Systems', code: 'CS302' }, profiles: { full_name: 'Dr. Gupta', username: 'gupta', avatar_url: null } },
  { id: 'mock-2-4', day_of_week: 2, start_time: '11:00', end_time: '13:00', subject_id: null, faculty_id: null, room: 'Lab Block, Room 3', slot_type: 'lab', created_at: new Date().toISOString(), subjects: { name: 'Operating Systems Lab', code: 'CS304' }, profiles: { full_name: 'Prof. Joshi', username: 'joshi', avatar_url: null } },
  { id: 'mock-2-5', day_of_week: 2, start_time: '14:00', end_time: '15:00', subject_id: null, faculty_id: null, room: 'CS Building, Room 208', slot_type: 'tutorial', created_at: new Date().toISOString(), subjects: { name: 'Computer Networks', code: 'CS303' }, profiles: { full_name: 'Dr. Kumar', username: 'kumar', avatar_url: null } },
  { id: 'mock-2-6', day_of_week: 2, start_time: '15:00', end_time: '16:00', subject_id: null, faculty_id: null, room: 'CS Building, Room 305', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Machine Learning', code: 'CS401' }, profiles: { full_name: 'Dr. Patel', username: 'patel', avatar_url: null } },
  { id: 'mock-3-1', day_of_week: 3, start_time: '08:30', end_time: '09:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 305', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Machine Learning', code: 'CS401' }, profiles: { full_name: 'Dr. Patel', username: 'patel', avatar_url: null } },
  { id: 'mock-3-2', day_of_week: 3, start_time: '09:30', end_time: '11:30', subject_id: null, faculty_id: null, room: 'Lab Block, Room 1', slot_type: 'lab', created_at: new Date().toISOString(), subjects: { name: 'Database Lab', code: 'CS302P' }, profiles: { full_name: 'Dr. Gupta', username: 'gupta', avatar_url: null } },
  { id: 'mock-3-3', day_of_week: 3, start_time: '11:30', end_time: '12:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 201', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Software Engineering', code: 'CS305' }, profiles: { full_name: 'Prof. Mehta', username: 'mehta', avatar_url: null } },
  { id: 'mock-4-1', day_of_week: 4, start_time: '08:30', end_time: '09:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 208', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Computer Networks', code: 'CS303' }, profiles: { full_name: 'Dr. Kumar', username: 'kumar', avatar_url: null } },
  { id: 'mock-4-2', day_of_week: 4, start_time: '09:30', end_time: '10:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 201', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Data Structures', code: 'CS201' }, profiles: { full_name: 'Prof. Sharma', username: 'sharma', avatar_url: null } },
  { id: 'mock-4-3', day_of_week: 4, start_time: '10:30', end_time: '12:30', subject_id: null, faculty_id: null, room: 'Lab Block, Room 2', slot_type: 'lab', created_at: new Date().toISOString(), subjects: { name: 'Networks Lab', code: 'CS303P' }, profiles: { full_name: 'Prof. Joshi', username: 'joshi', avatar_url: null } },
  { id: 'mock-5-1', day_of_week: 5, start_time: '08:30', end_time: '10:30', subject_id: null, faculty_id: null, room: 'Seminar Hall', slot_type: 'tutorial', created_at: new Date().toISOString(), subjects: { name: 'Project Review', code: 'CS408' }, profiles: { full_name: 'Dr. Singh', username: 'singh', avatar_url: null } },
  { id: 'mock-5-2', day_of_week: 5, start_time: '10:30', end_time: '11:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 305', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Machine Learning', code: 'CS401' }, profiles: { full_name: 'Dr. Patel', username: 'patel', avatar_url: null } },
  { id: 'mock-5-3', day_of_week: 5, start_time: '11:30', end_time: '12:30', subject_id: null, faculty_id: null, room: 'CS Building, Room 105', slot_type: 'lecture', created_at: new Date().toISOString(), subjects: { name: 'Database Systems', code: 'CS302' }, profiles: { full_name: 'Dr. Gupta', username: 'gupta', avatar_url: null } },
  { id: 'mock-6-1', day_of_week: 6, start_time: '09:00', end_time: '11:00', subject_id: null, faculty_id: null, room: 'Lab Block, Room 3', slot_type: 'lab', created_at: new Date().toISOString(), subjects: { name: 'Mini Project Lab', code: 'CS307P' }, profiles: { full_name: 'Prof. Mehta', username: 'mehta', avatar_url: null } },
  { id: 'mock-6-2', day_of_week: 6, start_time: '11:00', end_time: '12:00', subject_id: null, faculty_id: null, room: 'Library', slot_type: 'free', created_at: new Date().toISOString(), subjects: { name: 'Self Study / Library', code: null }, profiles: null },
];

function withMockFallback(data: TimetableSlot[], dayOfWeek?: number): TimetableSlot[] {
  if (data.length > 0) return data;
  if (dayOfWeek !== undefined) return MOCK_SLOTS.filter((s) => s.day_of_week === dayOfWeek);
  return MOCK_SLOTS;
}

export function useTimetable(dayOfWeek?: number) {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await timetableApi.listSlots(dayOfWeek);
      setSlots(withMockFallback(data, dayOfWeek));
    } catch {
      setSlots(withMockFallback([], dayOfWeek));
    } finally {
      setLoading(false);
    }
  }, [dayOfWeek]);
  useEffect(() => { load(); }, [load]);
  return { slots, loading, refresh: load };
}

export function useWeekTimetable() {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await timetableApi.listWeek();
      setSlots(withMockFallback(data));
    } catch {
      setSlots(withMockFallback([]));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { slots, loading, refresh: load };
}
