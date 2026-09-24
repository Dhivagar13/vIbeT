import { useState, useEffect, useCallback } from 'react';
import { aiChatApi } from '../lib/api';
import type { AIChatSession, AIChatMessage } from '../lib/types';

export function useAIChatSessions() {
  const [sessions, setSessions] = useState<AIChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await aiChatApi.listSessions();
      setSessions(data as AIChatSession[]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { sessions, loading, refresh: load };
}

export function useAIChatMessages(sessionId: string | null) {
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!sessionId) return;
    try {
      setLoading(true);
      const data = await aiChatApi.listMessages(sessionId);
      setMessages(data as AIChatMessage[]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [sessionId]);
  useEffect(() => { load(); }, [load]);
  return { messages, loading, refresh: load };
}

export function useAISendMessage() {
  const [loading, setLoading] = useState(false);
  const send = useCallback(async (sessionId: string, content: string) => {
    setLoading(true);
    try {
      const message = await aiChatApi.sendMessage(sessionId, content);
      return message;
    } finally { setLoading(false); }
  }, []);
  return { send, loading };
}

export function useCreateAIChat() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const create = useCallback(async (params?: { subject_id?: string; title?: string; model?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const session = await aiChatApi.createSession(params);
      return session;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create chat');
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);
  return { create, loading, error };
}


