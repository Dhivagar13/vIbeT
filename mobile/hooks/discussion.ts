import { useState, useEffect, useCallback } from 'react';
import { discussionApi } from '../lib/api';
import type { DiscussionThread, DiscussionReply } from '../lib/types';

export function useDiscussionThreads(params?: { subject_id?: string; department_id?: string; category?: string }) {
  const [threads, setThreads] = useState<DiscussionThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await discussionApi.listThreads(params);
      setThreads(data as DiscussionThread[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load threads');
    } finally {
      setLoading(false);
    }
  }, [params?.subject_id, params?.department_id, params?.category]);

  useEffect(() => { load(); }, [load]);

  return { threads, loading, error, refresh: load };
}

export function useDiscussionThread(threadId: string | null) {
  const [thread, setThread] = useState<DiscussionThread | null>(null);
  const [replies, setReplies] = useState<DiscussionReply[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!threadId) return;
    try {
      setLoading(true);
      const [t, r] = await Promise.all([
        discussionApi.getThread(threadId),
        discussionApi.listReplies(threadId),
      ]);
      setThread(t as DiscussionThread);
      setReplies(r as DiscussionReply[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [threadId]);

  useEffect(() => { load(); }, [load]);

  return { thread, replies, loading, refresh: load };
}

export function useCreateThread() {
  const [loading, setLoading] = useState(false);
  const create = useCallback(async (thread: { title: string; body: string; subject_id?: string; department_id?: string; category?: string; is_staff_only?: boolean }) => {
    setLoading(true);
    try {
      const id = await discussionApi.createThread(thread);
      return id;
    } finally {
      setLoading(false);
    }
  }, []);
  return { create, loading };
}

export function useReplyToThread() {
  const [loading, setLoading] = useState(false);
  const reply = useCallback(async (threadId: string, body: string, parentReplyId?: string) => {
    setLoading(true);
    try {
      const id = await discussionApi.reply(threadId, body, parentReplyId);
      return id;
    } finally {
      setLoading(false);
    }
  }, []);
  return { reply, loading };
}
