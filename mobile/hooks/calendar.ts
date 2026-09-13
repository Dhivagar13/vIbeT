import { useState, useEffect, useCallback } from 'react';
import { calendarApi, STATIC_EVENTS, type AcademicEvent } from '../lib/api/calendar';

export function useAcademicCalendar(year?: number, month?: number) {
  const [events, setEvents] = useState<AcademicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      if (year !== undefined && month !== undefined) {
        const data = await calendarApi.listMonth(year, month);
        setEvents(data);
      } else {
        const data = await calendarApi.listEvents();
        setEvents(data);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load calendar';
      setError(msg);
      setEvents(STATIC_EVENTS);
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    load();
  }, [load]);

  return { events, loading, error, refresh: load };
}

export function useAcademicEvents() {
  const [events, setEvents] = useState<AcademicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await calendarApi.listEvents();
      setEvents(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load events');
      setEvents(STATIC_EVENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { events, loading, error, refresh: load };
}
