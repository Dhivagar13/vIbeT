import { useState, useEffect, useCallback } from 'react';
import { notificationsApi } from '../lib/api';
import type { Notification } from '../lib/types';

export function useNotifications() {
  const [data, setData] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [notifications, count] = await Promise.all([
        notificationsApi.listNotifications(),
        notificationsApi.unreadCount(),
      ]);

      setData(notifications);
      setUnreadCount(count);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load notifications');
      setData([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, unreadCount, refetch: load };
}

/** Lightweight unread count for tab badge - does not fetch full list. */
export function useUnreadCount(pollMs = 30000) {
  const [count, setCount] = useState(0);
  const fetch = useCallback(async () => {
    try {
      const c = await notificationsApi.unreadCount();
      setCount(c);
    } catch {
      setCount(0);
    }
  }, []);
  useEffect(() => {
    fetch();
    if (pollMs > 0) {
      const id = setInterval(fetch, pollMs);
      return () => clearInterval(id);
    }
  }, [fetch, pollMs]);
  return { count, refetch: fetch };
}

export function useMarkNotificationRead() {
  const [loading, setLoading] = useState(false);

  const markRead = useCallback(async (notificationId: string) => {
    setLoading(true);
    try {
      await notificationsApi.markRead(notificationId);
    } catch (e) {
      console.error('Failed to mark notification as read:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  return { markRead, loading };
}

export function useNotificationDetail(id: string | undefined) {
  const [notification, setNotification] = useState<Notification | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const data = await notificationsApi.getNotification(id);
      if (!data) {
        const all = await notificationsApi.listNotifications(100);
        const found = all.find((n) => n.id === id) ?? null;
        setNotification(found);
        if (!found) setError('Notification not found');
      } else {
        setNotification(data);
      }
      if (data && !data.is_read) {
        await notificationsApi.markRead(data.id);
        setNotification((prev) => prev ? { ...prev, is_read: true } : prev);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load notification');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  const markRead = useCallback(async () => {
    if (notification && !notification.is_read) {
      await notificationsApi.markRead(notification.id);
      setNotification((prev) => prev ? { ...prev, is_read: true } : prev);
    }
  }, [notification]);

  return { notification, loading, error, refetch: fetch, markRead };
}
